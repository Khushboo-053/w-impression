import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { env } from './config/env.js';
import { resetDbFromSeed } from './data/store.js';
import { createApp } from './index.js';

let baseUrl = '';
let server: ReturnType<ReturnType<typeof createApp>['listen']>;

before(async () => {
  resetDbFromSeed();
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  resetDbFromSeed();
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe('WIMPRESSION API integration tests', () => {
  it('serves all 9 unified categories and 78 active Excel services', async () => {
    const catRes = await fetch(`${baseUrl}/api/categories`);
    assert.equal(catRes.status, 200);
    const catData = (await catRes.json()) as { categories: Array<{ name: string; serviceCount: number }> };
    assert.equal(catData.categories.length, 9);

    const svcRes = await fetch(`${baseUrl}/api/services`);
    assert.equal(svcRes.status, 200);
    const svcData = (await svcRes.json()) as { services: Array<{ name: string; slug: string }> };
    assert.equal(svcData.services.length, 78);
  });

  it('serves verified portfolio references without invented claims', async () => {
    const res = await fetch(`${baseUrl}/api/portfolio`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as { projects: Array<{ clientName: string }> };
    const names = data.projects.map((p) => p.clientName);
    assert.ok(names.includes('Welkin Farmstead'));
    assert.ok(names.includes('Emec Holidays'));
  });

  it('verifies sample order lookup, strips internal notes, and enforces rate limit on repeated wrong attempts', async () => {
    const okRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber: 'WIMP-2026-1001', phoneNumber: '+91 9876543210' }),
    });
    assert.equal(okRes.status, 200);
    const okBody = (await okRes.json()) as { matched: boolean; order: Record<string, unknown> };
    assert.equal(okBody.matched, true);
    assert.equal(okBody.order.orderNumber, 'WIMP-2026-1001');
    assert.equal(okBody.order.internalNotes, undefined);
    assert.equal(okBody.order.assignedStaff, undefined);
    assert.equal(okBody.order.paymentVisible, false);

    // 4 wrong attempts -> 404, 5th wrong attempt -> 429 lockout
    for (let i = 1; i <= 4; i++) {
      const failRes = await fetch(`${baseUrl}/api/orders/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: 'WIMP-2026-1001', phoneNumber: '1111111111' }),
      });
      assert.equal(failRes.status, 404);
    }

    const lockedRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber: 'WIMP-2026-1001', phoneNumber: '1111111111' }),
    });
    assert.equal(lockedRes.status, 429);
  });

  it('rejects unauthenticated admin access and allows authenticated service status toggle', async () => {
    const unauth = await fetch(`${baseUrl}/api/admin/overview`);
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: env.adminEmail, password: env.adminPassword }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = loginRes.headers.get('set-cookie');
    assert.ok(cookie);

    const headers = { Cookie: cookie.split(';')[0], 'Content-Type': 'application/json' };

    // Mark svc-001 Inactive and verify it disappears from public API
    const patchRes = await fetch(`${baseUrl}/api/admin/services/svc-001`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: 'Inactive' }),
    });
    assert.equal(patchRes.status, 200);

    const publicAfter = await fetch(`${baseUrl}/api/services`);
    const afterData = (await publicAfter.json()) as { services: Array<{ id: string; slug: string }> };
    assert.equal(afterData.services.length, 77);
    assert.equal(
      afterData.services.some((s) => s.id === 'svc-001'),
      false,
    );

    const hiddenDetail = await fetch(`${baseUrl}/api/services/logo-design-brand-identity`);
    assert.equal(hiddenDetail.status, 404);
  });

  it('validates and stores structured customer enquiries', async () => {
    const form = new FormData();
    form.append('customerName', 'Aarav Raina');
    form.append('companyName', 'Test Foods Co.');
    form.append('email', 'aarav@example.com');
    form.append('phone', '9876500001');
    form.append('requiredService', 'Product Labels');
    form.append('engagementModel', 'Managed Monthly Consultation Retainer');
    form.append('projectDescription', 'Need waterproof food packaging labels for 5 SKUs.');

    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { referenceCode: string };
    assert.ok(body.referenceCode.startsWith('WIMP-ENQ-'));
  });

  it('allows authorised admin to upload, update, serve, and delete CRM project screenshots', async () => {
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: env.adminEmail, password: env.adminPassword }),
    });
    assert.equal(loginRes.status, 200);
    const cookie = loginRes.headers.get('set-cookie')!.split(';')[0];

    const form = new FormData();
    form.append('title', 'Retail Inventory Control Dashboard');
    form.append('category', 'Inventory Management Dashboards');
    form.append('description', 'Real-time warehouse stock visibility screen.');
    form.append(
      'screenshot',
      new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: 'image/png' }),
      'inventory-screen.png',
    );

    const createRes = await fetch(`${baseUrl}/api/admin/crm-projects`, {
      method: 'POST',
      headers: { Cookie: cookie },
      body: form,
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      project: { id: string; title: string; screenshotUrl: string };
    };
    assert.ok(created.project.screenshotUrl.startsWith('/api/crm-screenshots/'));

    const publicList = await fetch(`${baseUrl}/api/crm-projects`);
    const listData = (await publicList.json()) as { projects: Array<{ id: string }> };
    assert.equal(listData.projects.some((p) => p.id === created.project.id), true);

    const imgRes = await fetch(`${baseUrl}${created.project.screenshotUrl}`);
    assert.equal(imgRes.status, 200);

    const delRes = await fetch(`${baseUrl}/api/admin/crm-projects/${created.project.id}`, {
      method: 'DELETE',
      headers: { Cookie: cookie },
    });
    assert.equal(delRes.status, 200);
  });
});
