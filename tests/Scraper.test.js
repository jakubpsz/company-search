import { jest } from '@jest/globals';

// Mock got-scraping using unstable_mockModule for ESM
jest.unstable_mockModule('got-scraping', () => ({
    gotScraping: {
        get: jest.fn()
    }
}));

// Import the mocked module and the module under test dynamically
const { gotScraping } = await import('got-scraping');
const Scraper = (await import('../src/services/Scraper.js')).default;

describe('Scraper', () => {
    let scraper;

    beforeEach(() => {
        scraper = new Scraper();
        jest.clearAllMocks();
    });

    test('should scrape a page and then scrape details for each company', async () => {
        const mockListHtml = `
            <div data-test="section-offers">
                <div data-test="default-offer">
                    <h3 data-test="text-company-name">Test Company</h3>
                    <span data-test="text-region">Warsaw</span>
                    <a data-test="link-offer" href="http://test.com/offer">Link</a>
                </div>
            </div>
        `;

        const mockDetailHtml = `
            <div>
                <h1 data-test="text-positionName">Senior Developer</h1>
                <div data-test="sections-benefit-contracts"><span data-test="offer-badge-title">B2B</span></div>
                <div data-test="section-technologies-expected"><span data-test="item-technologies-expected">Java</span></div>
                <a href="tel:+48123456789">Call us</a>
            </div>
        `;

        // Mock:
        // 1. List Page 1 (Found 1 company)
        // 2. List Page 2 (Empty/No offers -> stops loop)
        // 3. Detail Page (For the company found in Page 1)
        gotScraping.get
            .mockResolvedValueOnce({ body: mockListHtml })
            .mockResolvedValueOnce({ body: '<html></html>' })
            .mockResolvedValueOnce({ body: mockDetailHtml });

        // Mock sleep
        scraper.sleep = jest.fn().mockResolvedValue();

        const onProgress = jest.fn();
        // Test with location 'Sopot' and radius 50
        const companies = await scraper.scrape('test', 'Sopot', 50, onProgress);

        // Verify URL construction
        // Expected: https://www.pracuj.pl/praca/test;kw/Sopot;wp?rd=50
        expect(gotScraping.get).toHaveBeenCalledWith(expect.stringContaining('test;kw/Sopot;wp?rd=50'));

        expect(companies).toHaveLength(1);
        expect(companies[0].name).toBe('Test Company');
        expect(companies[0].jobTitle).toBe('Senior Developer');
        expect(companies[0].contractType).toBe('B2B');
        expect(companies[0].technologies).toContain('Java');
        expect(companies[0].phoneNumber).toBe('+48123456789');

        // Verify progress calls
        expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ phase: 'collecting' }));
        expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ phase: 'details' }));
    });

    test('should handle empty results gracefully', async () => {
        gotScraping.get.mockResolvedValue({ body: '<html></html>' });
        const companies = await scraper.scrape('test');
        expect(companies).toHaveLength(0);
    });

    test('should handle network errors gracefully', async () => {
        gotScraping.get.mockRejectedValue(new Error('Network Error'));
        const companies = await scraper.scrape('test');
        expect(companies).toHaveLength(0);
    });

    test('should handle malformed HTML in details', async () => {
        const mockListHtml = `
            <div data-test="section-offers">
                <div data-test="default-offer">
                    <h3 data-test="text-company-name">Test Company</h3>
                    <a data-test="link-offer" href="http://test.com/offer">Link</a>
                </div>
            </div>
        `;

        gotScraping.get
            .mockResolvedValueOnce({ body: mockListHtml })
            .mockResolvedValueOnce({ body: '<div>Malformed</div>' });

        scraper.sleep = jest.fn().mockResolvedValue();

        const companies = await scraper.scrape('test');
        expect(companies).toHaveLength(1);
        expect(companies[0].jobTitle).toBe(''); // Should be empty if not found
    });
});
