import Company from '../src/models/Company.js';

describe('Company', () => {
    test('should initialize with default values', () => {
        const company = new Company();
        expect(company.name).toBe('N/A');
        expect(company.location).toBe('N/A');
        expect(company.link).toBe('N/A');
        expect(company.technologies).toEqual([]);
    });

    test('should initialize with provided values', () => {
        const details = {
            jobTitle: 'Dev',
            technologies: ['JS'],
            phoneNumber: '123'
        };
        const company = new Company('Comp', 'Loc', 'Link', details);

        expect(company.name).toBe('Comp');
        expect(company.jobTitle).toBe('Dev');
        expect(company.technologies).toEqual(['JS']);
        expect(company.phoneNumber).toBe('123');
    });

    test('toObject should return correct structure', () => {
        const details = {
            jobTitle: 'Dev',
            technologies: ['JS', 'Node'],
            phoneNumber: '123'
        };
        const company = new Company('Comp', 'Loc', 'Link', details);
        const obj = company.toObject();

        expect(obj.name).toBe('Comp');
        expect(obj.technologies).toBe('JS, Node');
        expect(obj.phoneNumber).toBe('123');
    });
});
