import { key, entityPool, store } from '../../data.js';
import { sortItems } from '../../utils/sorting.js';

class EntityService {
    constructor() {
        this.getEntities = this.getEntities.bind(this);
        this.createEntities = this.createEntities.bind(this);
        this.entityPool = entityPool;
    }

    async getEntities(dataObject) {
        const { segment, search, sort } = dataObject;
        const match = (e) => (!segment || e.segment === segment) && (!search || e.name.toLowerCase().includes(String(search).trim().toLowerCase()));
        const pool = entityPool();
        let data = pool.filter((e) => e.source === 'master' && match(e));
        // Fallback: if master data has no relevant choice -> use visit history.
        if (data.length === 0) data = pool.filter((e) => e.source === 'history' && match(e));
        return ({ data: sortItems(data, sort.sortBy, sort.order) });
    }

    async createEntities(dataObject) {
        const { name, type, segment, region } = dataObject;
        const entity = { id: `ent-${String(store.entities.length + 1).padStart(3, '0')}`, name, type, segment, region };
        if (store.entities.some((e) => key(e) === key(entity))) {
            throw new AppError('Entitas sudah terdaftar.', 409, { name: 'Entitas dengan nama dan jenis yang sama sudah ada.' });
        }
        store.entities.push(entity);
        return ({ ...entity, source: 'master' });
    }
}

export default new EntityService();  