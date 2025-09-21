
const db = require('../models');
const crypto = require('crypto');
const Utils = require('../utils');

const Sequelize = db.Sequelize;
const Op = Sequelize.Op;

module.exports = class StocksDBApi {

    static async create(data, options) {
        const currentUser = (options && options.currentUser) || { id: null };
        const transaction = (options && options.transaction) || undefined;

        const stocks = await db.stocks.create(
            {
                id: data.id || undefined,

        symbol: data.symbol
        ||
        null
            ,

        company_name: data.company_name
        ||
        null
            ,

        current_price: data.current_price
        ||
        null
            ,

        market_cap: data.market_cap
        ||
        null
            ,

            importHash: data.importHash || null,
            createdById: currentUser.id,
            updatedById: currentUser.id,
    },
        { transaction },
    );

        return stocks;
    }

    static async bulkImport(data, options) {
        const currentUser = (options && options.currentUser) || { id: null };
        const transaction = (options && options.transaction) || undefined;

        // Prepare data - wrapping individual data transformations in a map() method
        const stocksData = data.map((item, index) => ({
                id: item.id || undefined,

                symbol: item.symbol
            ||
            null
            ,

                company_name: item.company_name
            ||
            null
            ,

                current_price: item.current_price
            ||
            null
            ,

                market_cap: item.market_cap
            ||
            null
            ,

            importHash: item.importHash || null,
            createdById: currentUser.id,
            updatedById: currentUser.id,
            createdAt: new Date(Date.now() + index * 1000),
    }));

        // Bulk create items
        const stocks = await db.stocks.bulkCreate(stocksData, { transaction });

        return stocks;
    }

    static async update(id, data, options) {
        const currentUser = (options && options.currentUser) || {id: null};
        const transaction = (options && options.transaction) || undefined;

        const stocks = await db.stocks.findByPk(id, {}, {transaction});

        const updatePayload = {};

        if (data.symbol !== undefined) updatePayload.symbol = data.symbol;

        if (data.company_name !== undefined) updatePayload.company_name = data.company_name;

        if (data.current_price !== undefined) updatePayload.current_price = data.current_price;

        if (data.market_cap !== undefined) updatePayload.market_cap = data.market_cap;

        updatePayload.updatedById = currentUser.id;

        await stocks.update(updatePayload, {transaction});

        return stocks;
    }

    static async deleteByIds(ids, options) {
        const currentUser = (options && options.currentUser) || { id: null };
        const transaction = (options && options.transaction) || undefined;

        const stocks = await db.stocks.findAll({
            where: {
                id: {
                    [Op.in]: ids,
                },
            },
            transaction,
        });

        await db.sequelize.transaction(async (transaction) => {
            for (const record of stocks) {
                await record.update(
                    {deletedBy: currentUser.id},
                    {transaction}
                );
            }
            for (const record of stocks) {
                await record.destroy({transaction});
            }
        });

        return stocks;
    }

    static async remove(id, options) {
        const currentUser = (options && options.currentUser) || {id: null};
        const transaction = (options && options.transaction) || undefined;

        const stocks = await db.stocks.findByPk(id, options);

        await stocks.update({
            deletedBy: currentUser.id
        }, {
            transaction,
        });

        await stocks.destroy({
            transaction
        });

        return stocks;
    }

    static async findBy(where, options) {
        const transaction = (options && options.transaction) || undefined;

        const stocks = await db.stocks.findOne(
            { where },
            { transaction },
        );

        if (!stocks) {
            return stocks;
        }

        const output = stocks.get({plain: true});

        return output;
    }

    static async findAll(filter, options) {
        const limit = filter.limit || 0;
        let offset = 0;
        let where = {};
        const currentPage = +filter.page;

        const user = (options && options.currentUser) || null;

        offset = currentPage * limit;

        const orderBy = null;

        const transaction = (options && options.transaction) || undefined;

        let include = [];

        if (filter) {
            if (filter.id) {
                where = {
                    ...where,
                    ['id']: Utils.uuid(filter.id),
                };
            }

                if (filter.symbol) {
                    where = {
                        ...where,
                        [Op.and]: Utils.ilike(
                            'stocks',
                            'symbol',
                            filter.symbol,
                        ),
                    };
                }

                if (filter.company_name) {
                    where = {
                        ...where,
                        [Op.and]: Utils.ilike(
                            'stocks',
                            'company_name',
                            filter.company_name,
                        ),
                    };
                }

            if (filter.current_priceRange) {
                const [start, end] = filter.current_priceRange;

                if (start !== undefined && start !== null && start !== '') {
                    where = {
                        ...where,
                    current_price: {
                    ...where.current_price,
                            [Op.gte]: start,
                    },
                };
                }

                if (end !== undefined && end !== null && end !== '') {
                    where = {
                        ...where,
                    current_price: {
                    ...where.current_price,
                            [Op.lte]: end,
                    },
                };
                }
            }

            if (filter.market_capRange) {
                const [start, end] = filter.market_capRange;

                if (start !== undefined && start !== null && start !== '') {
                    where = {
                        ...where,
                    market_cap: {
                    ...where.market_cap,
                            [Op.gte]: start,
                    },
                };
                }

                if (end !== undefined && end !== null && end !== '') {
                    where = {
                        ...where,
                    market_cap: {
                    ...where.market_cap,
                            [Op.lte]: end,
                    },
                };
                }
            }

            if (filter.active !== undefined) {
                where = {
                    ...where,
                    active: filter.active === true || filter.active === 'true'
                };
            }

            if (filter.createdAtRange) {
                const [start, end] = filter.createdAtRange;

                if (start !== undefined && start !== null && start !== '') {
                    where = {
                        ...where,
                        ['createdAt']: {
                            ...where.createdAt,
                            [Op.gte]: start,
                        },
                    };
                }

                if (end !== undefined && end !== null && end !== '') {
                    where = {
                        ...where,
                        ['createdAt']: {
                            ...where.createdAt,
                            [Op.lte]: end,
                        },
                    };
                }
            }
        }

        const queryOptions = {
            where,
            include,
            distinct: true,
            order: filter.field && filter.sort
                ? [[filter.field, filter.sort]]
                : [['createdAt', 'desc']],
            transaction: options?.transaction,
            logging: console.log
        };

        if (!options?.countOnly) {
            queryOptions.limit = limit ? Number(limit) : undefined;
            queryOptions.offset = offset ? Number(offset) : undefined;
        }

        try {
            const { rows, count } = await db.stocks.findAndCountAll(queryOptions);

            return {
                rows: options?.countOnly ? [] : rows,
                count: count
            };
        } catch (error) {
            console.error('Error executing query:', error);
            throw error;
        }
    }

    static async findAllAutocomplete(query, limit, offset) {
        let where = {};

        if (query) {
            where = {
                [Op.or]: [
                    { ['id']: Utils.uuid(query) },
                    Utils.ilike(
                        'stocks',
                        'company_name',
                        query,
                    ),
                ],
            };
        }

        const records = await db.stocks.findAll({
            attributes: [ 'id', 'company_name' ],
            where,
            limit: limit ? Number(limit) : undefined,
            offset: offset ? Number(offset) : undefined,
            orderBy: [['company_name', 'ASC']],
        });

        return records.map((record) => ({
            id: record.id,
            label: record.company_name,
        }));
    }

};

