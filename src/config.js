const config = {
    // Base URL for pracuj.pl job search
    baseUrl: 'https://www.pracuj.pl/praca',

    // Selectors for Cheerio (Standard CSS)
    selectors: {
        // The container for the list of results
        resultsList: '[data-test="section-offers"]',
        // A single company/offer item in the list
        companyItem: '[data-test="default-offer"], [data-test="positioned-offer"]',
        // Company name within the item
        companyName: '[data-test="text-company-name"]',
        // Company location within the item
        companyLocation: '[data-test="text-region"]',
        // Link to the company profile/offer
        companyLink: '[data-test="link-offer"]',
        // Next page button (for pagination check)
        nextPage: '[data-test="bottom-pagination-button-next"]',

        // Detail page selectors
        jobTitle: '[data-test="text-positionName"]',
        employerName: '[data-test="text-employerName"]',
        workplace: '[data-test="sections-benefit-workplaces"] [data-test="offer-badge-title"]',
        contractType: '[data-test="sections-benefit-contracts"] [data-test="offer-badge-title"]',
        workSchedule: '[data-test="sections-benefit-work-schedule"] [data-test="offer-badge-title"]',
        positionLevel: '[data-test="sections-benefit-employment-type-name"] [data-test="offer-badge-title"]',
        workMode: '[data-test^="sections-benefit-work-modes"] [data-test="offer-badge-title"]',
        technologiesExpected: '[data-test="section-technologies-expected"] [data-test="item-technologies-expected"]',
        technologiesOptional: '[data-test="section-technologies-optional"] [data-test="item-technologies-optional"]',
        responsibilities: '[data-test="section-responsibilities"] li',
        requirements: '[data-test="section-requirements"] li',
        benefits: '[data-test="section-benefits"] [data-test="text-benefit-title"]',
        phoneNumber: 'a[href^="tel:"]'
    },

    // Delay between requests in milliseconds
    delay: 1000
};

export default config;
