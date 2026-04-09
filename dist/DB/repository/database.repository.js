export class DatabaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ data, options }) {
        return await this.model.create(data, options);
    }
    async createOne({ data, options }) {
        const [doc] = await this.create({
            data: [data],
            options
        });
        if (!doc) {
            throw new Error("Failed to create document");
        }
        return doc;
    }
    async findOne({ filter, projection, options }) {
        const doc = this.model.findOne(filter, projection);
        if (options?.lean)
            doc.lean(options.lean);
        if (options?.lean)
            doc.populate(options.populate);
        return await doc.exec();
    }
    async findbyid({ _id, projection, options }) {
        const doc = this.model.findById(_id, projection);
        if (options?.lean)
            doc.lean(options.lean);
        if (options?.lean)
            doc.populate(options.populate);
        return await doc.exec();
    }
    async findOneAndUpdate({ filter, update, options = { new: true } }) {
        return await this.model.findOneAndUpdate(filter, update, options);
    }
    async findByIdAndUpdate({ _id, update, options = { new: true } }) {
        return await this.model.findByIdAndUpdate(_id, update, options);
    }
    async updateOne({ filter, update, options }) {
        return await this.model.updateOne(filter, update, options);
    }
    async updateMany({ filter, update, options }) {
        return await this.model.updateMany(filter, update, options);
    }
    async deleteOne({ filter }) {
        return await this.model.deleteOne(filter);
    }
    async deleteMany({ filter }) {
        return await this.model.deleteMany(filter);
    }
    async findOneAndDelete({ filter }) {
        return await this.model.findOneAndDelete(filter);
    }
    async findByIdAndDelete({ _id }) {
        return await this.model.findByIdAndDelete(_id);
    }
}
