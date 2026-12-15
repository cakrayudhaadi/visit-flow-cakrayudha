
import ActivityService from './activity.service.js';
import{ fail } from '../../utils/errorHandler.js';
import { SEGMENTS, STATUSES, ACTIVITY_SORT_FIELDS } from '../../utils/enum.js';
import { parseSort } from '../../utils/sorting.js'

const isDate = (s) =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

class ActivityController{
    constructor() {
        this.getActivities = this.getActivities.bind(this);
        this.createActivities = this.createActivities.bind(this);
        this.updateActivities = this.updateActivities.bind(this);
        this.ActivityService = ActivityService;
    }

    async getActivities(req, res){
        const { segment, status, from, to, search } = req.query;
        const bad = {};
        if (segment && !SEGMENTS.includes(segment)) bad.segment = 'Segmen harus B2G atau B2B.';
        if (status && !STATUSES.includes(status)) bad.status = 'Status harus NOT_VISITED atau VISITED.';
        if (from && !isDate(from)) bad.from = 'Format tanggal mulai harus YYYY-MM-DD.';
        if (to && !isDate(to)) bad.to = 'Format tanggal akhir harus YYYY-MM-DD.';
        if (!bad.from && !bad.to && from && to && from > to) bad.to = 'Tanggal akhir tidak boleh sebelum tanggal mulai.';
        const sort = parseSort(req.query, ACTIVITY_SORT_FIELDS, 'visitDate');
        Object.assign(bad, sort.bad);
        if (Object.keys(bad).length) return fail(res, 400, 'Filter atau pengurutan tidak valid.', bad);

        try{
            const response = await this.ActivityService.getActivities({
                segment,
                status,
                from,
                to,
                search,
                sort
            });

            return res.send(response);
        } catch (error) {
            return fail(res, error.statusCode, error.message, error.data);
        }
    }
    
    async createActivities(req, res){
        const { entityId, segment, visitDate } = req.body || {};
        const bad = {};
        if (!SEGMENTS.includes(segment)) bad.segment = 'Pilih segmen B2G atau B2B.';
        if (!isDate(visitDate)) bad.visitDate = 'Tanggal kunjungan wajib diisi dengan format YYYY-MM-DD.';
        if (Object.keys(bad).length) return fail(res, 400, 'Data belum lengkap atau tidak valid.', bad);

        try{
            const response = await this.ActivityService.createActivities({
                entityId,
                segment,
                visitDate,
                salesId: req.user.id,
                salesName: req.user.name
            });

            return res.status(201).send(response);
        } catch (error) {
            return fail(res, error.statusCode, error.message, error.data);
        }
    }

    async updateActivities(req, res){
        const { status } = req.body || {};
        const id = req.params.id;
        if (!STATUSES.includes(status)) return fail(res, 400, 'Status harus NOT_VISITED atau VISITED.', { status: 'Status tidak valid.' });

        try{
            const response = await this.ActivityService.updateActivities({
                id,
                status,
                salesRole: req.user.role,
                salesId: req.user.id,
            });

            return res.send(response);
        } catch (error) {
            return fail(res, error.statusCode, error.message, error.data);
        }
    }
}

export default new ActivityController();