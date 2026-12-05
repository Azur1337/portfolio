export interface StatusLine {
	text: string;
}

export interface Status {
	headline: string[];

	chip: string;

	status: string;

	statusWord: string;

	currently: StatusLine[];

	contactChip: string;

	contactWord: string;

	emailUser: string;
	emailHost: string;

	github: string;

	githubUrl: string;

	linkedin: string;

	linkedinUrl: string;

	blogUrl: string;

	note: string;
}

export const status: Status = {
	headline: ['Computer science student.', 'Off the job market.', 'Based in Bochum.'],
	chip: 'STATUS',
	status: 'NOT LOOKING FOR ROLES',
	statusWord: 'EMPLOYED',
	currently: [
		{ text: 'SOFTWARE DEVELOPER AT ADESSO SE' },
		{ text: 'B.SC. COMPUTER SCIENCE, HOCHSCHULE BOCHUM' }
	],
	contactChip: 'CONTACT',
	contactWord: 'REACH ME',
	emailUser: 'azur',
	emailHost: 'linux.com',
	github: 'Azur1337',
	githubUrl: 'https://github.com/Azur1337',
	linkedin: 'azurdev',
	linkedinUrl: 'https://www.linkedin.com/in/azurdev/',
	blogUrl: '/blog',
	note: 'Not looking for new roles right now. Open to collaboration and questions about the work. Email is fastest, I reply within a day or two.'
};
