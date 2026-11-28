import mongoose from 'mongoose';

const CompanySchema = new mongoose.Schema({
    key: {type: String, required: true},
    name: {type: String, required: true},
    founder: {type: String, required: true},
    year: {type: Number, required: true},
    address: {type: String, required: true},
});

// CompanySchema.methods.increaseSalary = salary => {
//     return salary += 0.2 * salary;
// }

export default mongoose.models.Company || mongoose.model('Company', CompanySchema);