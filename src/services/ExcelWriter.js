import ExcelJS from 'exceljs';
import path from 'path';

/**
 * Service responsible for writing data to Excel files.
 */
class ExcelWriter {
    constructor(directory) {
        this.directory = directory;
    }

    /**
     * Writes a list of Company objects to an Excel file.
     * @param {Array<Company>} companies - List of Company objects.
     * @param {string} filename - Name of the file (without extension).
     * @returns {Promise<string>} - The full path to the created file.
     */
    async write(companies, filename) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fullFilename = `${filename}_${timestamp}.xlsx`;
        const filePath = path.join(this.directory, fullFilename);

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Companies');

        worksheet.columns = [
            { header: 'Company Name', key: 'name', width: 30 },
            { header: 'Job Title', key: 'jobTitle', width: 30 },
            { header: 'Location', key: 'location', width: 20 },
            { header: 'Offer URL', key: 'profileUrl', width: 50 },
            { header: 'Contract Type', key: 'contractType', width: 20 },
            { header: 'Work Schedule', key: 'workSchedule', width: 20 },
            { header: 'Level', key: 'positionLevel', width: 20 },
            { header: 'Work Mode', key: 'workMode', width: 20 },
            { header: 'Technologies', key: 'technologies', width: 40 },
            { header: 'Responsibilities', key: 'responsibilities', width: 50 },
            { header: 'Requirements', key: 'requirements', width: 50 },
            { header: 'Benefits', key: 'benefits', width: 50 },
            { header: 'Phone Number', key: 'phoneNumber', width: 20 }
        ];

        const records = companies.map(c => c.toObject());
        worksheet.addRows(records);

        await workbook.xlsx.writeFile(filePath);

        return fullFilename;
    }
}

export default ExcelWriter;
