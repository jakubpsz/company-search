/**
 * Represents a Company entity with scraped data.
 * This class encapsulates the data structure for a company.
 */
class Company {
    constructor(name, location, link, details = {}) {
        this.name = name ? name.trim() : 'N/A';
        this.location = location ? location.trim() : 'N/A';
        this.link = link || 'N/A';

        // Detailed info
        this.jobTitle = details.jobTitle || '';
        this.contractType = details.contractType || '';
        this.workSchedule = details.workSchedule || '';
        this.positionLevel = details.positionLevel || '';
        this.workMode = details.workMode || '';
        this.technologies = details.technologies || [];
        this.responsibilities = details.responsibilities || [];
        this.requirements = details.requirements || [];
        this.benefits = details.benefits || [];
        this.phoneNumber = details.phoneNumber || '';
    }

    /**
     * Returns the company data as a plain object.
     * @returns {Object}
     */
    toObject() {
        return {
            name: this.name,
            location: this.location,
            profileUrl: this.link,
            jobTitle: this.jobTitle,
            contractType: this.contractType,
            workSchedule: this.workSchedule,
            positionLevel: this.positionLevel,
            workMode: this.workMode,
            technologies: this.technologies.join(', '),
            responsibilities: this.responsibilities.join('; '),
            requirements: this.requirements.join('; '),
            benefits: this.benefits.join(', '),
            phoneNumber: this.phoneNumber
        };
    }
}

export default Company;
