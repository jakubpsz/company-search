import { gotScraping } from 'got-scraping';
import * as cheerio from 'cheerio';
import config from '../config.js';
import Company from '../models/Company.js';

/**
 * Main Scraper class.
 * Handles HTTP requests, HTML parsing, and pagination.
 */
class Scraper {
    constructor() {
        // got-scraping handles user-agent rotation automatically
    }

    /**
     * Helper to pause execution for a specified duration.
     * @param {number} ms - Milliseconds to sleep.
     */
    async sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Constructs the scraping URL based on parameters.
     * @param {string} query 
     * @param {string} location 
     * @param {number} radius 
     * @param {number} page 
     * @returns {string}
     */
    buildUrl(query, location, radius, page) {
        const encodedQuery = encodeURIComponent(query);
        const encodedLocation = location ? encodeURIComponent(location) : '';

        // Base: https://www.pracuj.pl/praca/query;kw
        let url = `${config.baseUrl}/${encodedQuery};kw`;

        if (encodedLocation) {
            url += `/${encodedLocation};wp`;
        }

        const queryParams = [];
        if (radius > 0) {
            queryParams.push(`rd=${radius}`);
        }
        if (page > 1) {
            queryParams.push(`pn=${page}`);
        }

        if (queryParams.length > 0) {
            url += `?${queryParams.join('&')}`;
        }

        return url;
    }

    /**
     * Performs the search and scrapes results across multiple pages.
     * @param {string} query - The search term.
     * @param {string} location - The location (optional).
     * @param {number} radius - The radius in km (optional).
     * @param {function} onProgress - Callback for progress updates.
     * @returns {Promise<Array<Company>>} - List of scraped companies.
     */
    async scrape(query, location = '', radius = 0, onProgress = () => { }) {
        let allCompanies = [];
        let page = 1;
        let hasNextPage = true;

        try {
            // Phase 1: Collect all links
            console.log('Starting Phase 1: Collecting links...');
            while (hasNextPage) {
                console.log(`Scraping list page ${page} for query "${query}"...`);

                const url = this.buildUrl(query, location, radius, page);
                const basicCompanies = await this.scrapeListPage(url);

                if (basicCompanies.length === 0) {
                    console.log(`No companies found on page ${page}. Stopping list scrape.`);
                    break;
                }

                allCompanies = allCompanies.concat(basicCompanies);
                console.log(`Found ${basicCompanies.length} offers on page ${page}. Total so far: ${allCompanies.length}`);

                // Notify progress (Phase 1)
                onProgress({
                    phase: 'collecting',
                    count: allCompanies.length,
                    page: page
                });

                if (page >= 50) {
                    console.log('Reached max page limit (50). Stopping.');
                    break;
                }

                page++;
                await this.sleep(config.delay);
            }

            // Phase 2: Scrape details
            console.log(`Starting Phase 2: Scraping details for ${allCompanies.length} offers...`);
            const totalOffers = allCompanies.length;

            for (let i = 0; i < totalOffers; i++) {
                const company = allCompanies[i];
                console.log(`Scraping details for: ${company.name} (${i + 1}/${totalOffers})`);

                try {
                    const details = await this.scrapeOfferDetails(company.link);
                    Object.assign(company, details);
                } catch (err) {
                    console.error(`Failed to scrape details for ${company.link}: ${err.message}`);
                }

                // Notify progress (Phase 2)
                onProgress({
                    phase: 'details',
                    current: i + 1,
                    total: totalOffers,
                    companyName: company.name
                });

                await this.sleep(config.delay);
            }

            return allCompanies;

        } catch (error) {
            console.error('Error during scraping:', error.message);
            return allCompanies;
        }
    }

    /**
     * Scrapes the list page to get basic company info and links.
     * @param {string} url 
     * @returns {Promise<Array<Company>>}
     */
    async scrapeListPage(url) {
        try {
            const response = await gotScraping.get(url);
            const $ = cheerio.load(response.body);
            const companies = [];

            $(config.selectors.companyItem).each((i, el) => {
                const name = $(el).find(config.selectors.companyName).text().trim();
                const location = $(el).find(config.selectors.companyLocation).text().trim();
                const link = $(el).find(config.selectors.companyLink).attr('href');

                if (name && link) {
                    companies.push(new Company(name, location, link));
                }
            });

            return companies;

        } catch (error) {
            if (error.response && error.response.statusCode === 404) {
                console.log('Page not found (404). End of results.');
                return [];
            }
            console.error(`Failed to scrape list page ${url}: ${error.message}`);
            return [];
        }
    }

    /**
     * Scrapes detailed information from a specific offer page.
     * @param {string} url 
     * @returns {Promise<Object>}
     */
    async scrapeOfferDetails(url) {
        try {
            const response = await gotScraping.get(url);
            const $ = cheerio.load(response.body);

            const details = {
                jobTitle: $(config.selectors.jobTitle).text().trim(),
                contractType: $(config.selectors.contractType).text().trim(),
                workSchedule: $(config.selectors.workSchedule).text().trim(),
                positionLevel: $(config.selectors.positionLevel).text().trim(),
                workMode: $(config.selectors.workMode).text().trim(),
                technologies: [],
                responsibilities: [],
                requirements: [],
                benefits: []
            };

            // Technologies
            $(config.selectors.technologiesExpected).each((i, el) => {
                details.technologies.push($(el).text().trim());
            });
            $(config.selectors.technologiesOptional).each((i, el) => {
                details.technologies.push($(el).text().trim() + ' (Optional)');
            });

            // Responsibilities
            $(config.selectors.responsibilities).each((i, el) => {
                details.responsibilities.push($(el).text().trim());
            });

            // Requirements
            $(config.selectors.requirements).each((i, el) => {
                details.requirements.push($(el).text().trim());
            });

            // Benefits
            $(config.selectors.benefits).each((i, el) => {
                details.benefits.push($(el).text().trim());
            });

            // Phone Number
            const phoneLink = $(config.selectors.phoneNumber).attr('href');
            if (phoneLink) {
                details.phoneNumber = phoneLink.replace('tel:', '').trim();
            }

            return details;

        } catch (error) {
            console.error(`Failed to scrape details from ${url}: ${error.message}`);
            return {};
        }
    }
}

export default Scraper;
