import { jest } from '@jest/globals';

const { default: ExcelJS } = await import('exceljs');

// Mock exceljs
const mockAddRows = jest.fn();
const mockWriteFile = jest.fn().mockResolvedValue();
const mockAddWorksheet = jest.fn().mockReturnValue({
    columns: [],
    addRows: mockAddRows
});

// Spy on Workbook
jest.spyOn(ExcelJS, 'Workbook').mockImplementation(() => ({
    addWorksheet: mockAddWorksheet,
    xlsx: {
        writeFile: mockWriteFile
    }
}));

const ExcelWriter = (await import('../src/services/ExcelWriter.js')).default;
const Company = (await import('../src/models/Company.js')).default;

describe('ExcelWriter', () => {
    let excelWriter;
    const mockDir = '/tmp';

    beforeEach(() => {
        excelWriter = new ExcelWriter(mockDir);
        jest.clearAllMocks();
    });

    test('should write companies to an Excel file', async () => {
        const companies = [
            new Company('Test Co', 'Warsaw', 'http://test.com', { jobTitle: 'Dev' })
        ];

        const filename = await excelWriter.write(companies, 'test');

        expect(ExcelJS.Workbook).toHaveBeenCalled();
        expect(mockAddWorksheet).toHaveBeenCalledWith('Companies');
        expect(mockAddRows).toHaveBeenCalledWith(expect.arrayContaining([
            expect.objectContaining({ name: 'Test Co', jobTitle: 'Dev' })
        ]));
        expect(mockWriteFile).toHaveBeenCalled();
        expect(filename).toMatch(/test_.*\.xlsx/);
    });
});
