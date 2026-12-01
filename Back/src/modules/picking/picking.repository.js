/**
 * ============================================================
 *  PICKING REPOSITORY — AH WAREHOUSE SQL DATA STORE
 * ============================================================
 */

let sessionsStore = [
  {
    id: 'sess-01',
    orderId: 'ORD-2026-0005',
    workerId: '3',
    status: 'IN_PROGRESS',
    startedAt: '2026-11-18T14:10:00Z',
    completedAt: null,
    tasks: [
      { id: 'tsk-01', sessionId: 'sess-01', productId: 4, productName: 'Decor Plastic', locationCode: 'BAY-01 (LED 3)', ledIndex: 3, quantity: 1, pickedQuantity: 1, status: 'PICKED', rfidTagId: 'E2:80:11:42:04:A3' },
      { id: 'tsk-02', sessionId: 'sess-01', productId: 6, productName: 'Green LED', locationCode: 'BAY-01 (LED 5)', ledIndex: 5, quantity: 2, pickedQuantity: 2, status: 'PICKED', rfidTagId: 'E2:80:11:42:06:A5' },
      { id: 'tsk-03', sessionId: 'sess-01', productId: 16, productName: 'Tick Time Button', locationCode: 'BAY-02 (LED 15)', ledIndex: 15, quantity: 1, pickedQuantity: 0, status: 'PENDING', rfidTagId: 'E2:80:11:42:16:AF' },
    ],
  },
];

export const pickingRepository = {
  findAll: async ({ page = 1, limit = 20, offset = 0, status, workerId }) => {
    let list = [...sessionsStore];
    if (status) list = list.filter((s) => s.status === status);
    if (workerId) list = list.filter((s) => String(s.workerId) === String(workerId));
    const count = list.length;
    const rows = list.slice(offset, offset + limit);
    return { rows, count };
  },

  findById: async (id) => {
    return sessionsStore.find((s) => s.id === id) || null;
  },

  findByOrderId: async (orderId) => {
    return sessionsStore.find((s) => s.orderId === orderId) || null;
  },

  findActiveByWorkerId: async (workerId) => {
    return sessionsStore.find((s) => String(s.workerId) === String(workerId) && s.status === 'IN_PROGRESS') || null;
  },

  findMySession: async (workerId) => {
    return pickingRepository.findActiveByWorkerId(workerId);
  },

  create: async (sessionData, tasksData = []) => {
    const newSession = {
      id: `sess-${Date.now()}`,
      orderId: sessionData.orderId,
      workerId: sessionData.workerId,
      status: 'IN_PROGRESS',
      startedAt: new Date().toISOString(),
      tasks: tasksData.map((t, i) => ({
        id: `tsk-${i + 1}`,
        sessionId: `sess-${Date.now()}`,
        productId: t.productId,
        quantity: t.quantity,
        pickedQuantity: 0,
        status: 'PENDING',
        locationCode: t.locationCode || 'BAY-01',
        ledIndex: t.ledIndex || 0,
        rfidTagId: t.rfidTagId,
      })),
    };
    sessionsStore.push(newSession);
    return newSession;
  },

  updateStatus: async (id, status) => {
    const s = await pickingRepository.findById(id);
    if (!s) return null;
    s.status = status;
    if (status === 'COMPLETED') s.completedAt = new Date().toISOString();
    return s;
  },

  updateTaskStatus: async (taskId, status, pickedQuantity) => {
    for (const s of sessionsStore) {
      const task = s.tasks.find((t) => t.id === taskId);
      if (task) {
        task.status = status;
        if (pickedQuantity !== undefined) task.pickedQuantity = pickedQuantity;
        return task;
      }
    }
    return null;
  },
};
