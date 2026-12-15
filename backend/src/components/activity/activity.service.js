import { AppError } from '../../utils/errorHandler.js';
import { entityPool, store } from '../../data.js';
import { sortItems } from '../../utils/sorting.js';

class ActivityService {
    constructor() {
        this.getActivities = this.getActivities.bind(this);
        this.createActivities = this.createActivities.bind(this);
        this.updateActivities = this.updateActivities.bind(this);
    }

    async createActivities(dataObject) {
        const { entityId, segment, visitDate, salesId, salesName } = dataObject;
        
        const bad = {}
        const entity = entityId ? entityPool().find((e) => e.id === entityId) : null;
        if (!entityId) bad.entityId = 'Pilih entitas yang akan dikunjungi.';
        else if (!entity) bad.entityId = 'Entitas tidak ditemukan.';
        else if (!bad.segment && entity.segment !== segment) bad.entityId = `Entitas ini berada di segmen ${entity.segment}, bukan ${segment}.`;
        if (Object.keys(bad).length) throw new AppError('Data belum lengkap atau tidak valid', 400, bad);

        const dup = store.activities.some((a) => a.entityId === entity.id && a.visitDate === visitDate && a.salesId === req.user.id);
        if (dup) throw new AppError('Rencana kunjungan yang sama sudah ada', 400, {
            visitDate: 'Anda sudah punya rencana ke entitas ini di tanggal tersebut.'
        });

        const next = store.activities.length + 1;
        const activity = {
            id: `act-${String(next).padStart(3, '0')}`,
            entityId: entity.id,
            entityName: entity.name,
            entityType: entity.type,
            segment: entity.segment,
            region: entity.region,
            visitDate,
            status: 'NOT_VISITED',
            salesId,
            salesName,
        };
        store.activities.push(activity);
        return activity;
    }

    async getActivities(dataObject) {
        const { segment, status, from, to, search, sort } = dataObject;
        
        const q = search ? String(search).trim().toLowerCase() : '';
        const filtered = store.activities
        .filter(
            (a) =>
            (!segment || a.segment === segment) &&
            (!status || a.status === status) &&
            (!from || a.visitDate >= from) &&
            (!to || a.visitDate <= to) &&
            (!q || a.entityName.toLowerCase().includes(q))
        );
        const data = sortItems(filtered, sort.sortBy, sort.order);
        const visited = data.filter((a) => a.status === 'VISITED').length;
        return ({ data, summary: { total: data.length, visited, notVisited: data.length - visited } });
    }

    async updateActivities(dataObject) {
        const { id, status, salesRole, salesId } = dataObject;

        const activity = store.activities.find((a) => a.id === id);
        if (!activity) throw new AppError('Rencana kunjungan tidak ditemukan.', 404);
        if (salesRole !== 'manager' && activity.salesId !== salesId) {
            throw new AppError('Anda sudah punya rencana ke entitas ini di tanggal tersebut', 403);
        }
        activity.status = status;
        return activity;
    }
}

export default new ActivityService();  