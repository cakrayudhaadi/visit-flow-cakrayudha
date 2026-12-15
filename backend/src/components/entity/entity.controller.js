import EntityService from './entity.service.js';
import { fail } from '../../utils/errorHandler.js';
import { SEGMENTS, ENTITY_TYPES, ENTITY_SORT_FIELDS } from '../../utils/enum.js';
import { parseSort } from '../../utils/sorting.js'

class EntityController{
    constructor() {
        this.getEntities = this.getEntities.bind(this);
        this.createEntities = this.createEntities.bind(this);
        this.EntityService = EntityService;
    }

    async getEntities(req, res){
        const { segment, search } = req.query;
        const sort = parseSort(req.query, ENTITY_SORT_FIELDS, 'name');
        if (segment && !SEGMENTS.includes(segment)) return fail(res, 400, 'Segmen harus B2G atau B2B.');
        if (Object.keys(sort.bad).length) return fail(res, 400, 'Pengurutan tidak valid.', sort.bad);

        try{
            const response = await this.EntityService.getEntities({
                segment,
                search,
                sort
            });

            return res.send(response);
        } catch (error) {
            return fail(res, error.statusCode, error.message, error.data);
        }
    }

    async createEntities(req, res){
        const text = (v) => (typeof v === 'string' ? v.trim() : '');
        const name = text(req.body?.name);
        const region = text(req.body?.region);
        const { type, segment } = req.body || {};
        const bad = {};
        if (!name) bad.name = 'Nama entitas wajib diisi.';
        else if (name.length > 100) bad.name = 'Nama entitas maksimal 100 karakter.';
        if (!ENTITY_TYPES.includes(type)) bad.type = 'Pilih jenis entitas.';
        if (!SEGMENTS.includes(segment)) bad.segment = 'Pilih segmen B2G atau B2B.';
        if (!region) bad.region = 'Wilayah wajib diisi.';
        if (Object.keys(bad).length) return fail(res, 400, 'Data entitas belum lengkap atau tidak valid.', bad);

        try{
            const response = await this.EntityService.createEntities({
                name,
                type,
                segment,
                region
            });

            return res.status(201).send(response);
        } catch (error) {
            return fail(res, error.statusCode, error.message, error.data);
        }
    }
}

export default new EntityController();