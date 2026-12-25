export type Line = { text: string; ai?: boolean; bullet?: boolean };

export type Column =
	| {
			kind: 'notes';
			id: string;
			title: string;
			lines: Line[];
			note: Line;
	  }
	| {
			kind: 'navtest';
			id: string;
			title: string;
			badge: string;
			models: { label: string }[];
			selected: number;
			note: Line;
	  }
	| {
			kind: 'uidesign';
			id: string;
			title: string;
			badge: string;
			steps: { n: string; label: string; caption: string; ai?: boolean }[];
			selected: number;
	  }
	| {
			kind: 'shipped';
			id: string;
			title: string;
			status: string;
			metrics: { value: string; unit: string }[];
			gate: Line;
	  }
	| {
			kind: 'cards';
			id: string;
			title: string;
			cards: { name: string; sub: string }[];
			note: Line;
	  }
	| {
			kind: 'tokens';
			id: string;
			title: string;
			badge: string;
			tags: string[];
			bullets: string[];
			swatches: { name: string; value: string; hex: string }[];
			note: Line;
	  }
	| {
			kind: 'local';
			id: string;
			title: string;
			badge: string;
			tags: string[];
			bullets: string[];
			note: Line;
	  };

export type Link = { from: string; to: string };

export type FlowStep = {
	id: string;
	title: string;
	sub: string;
	ai?: boolean;
	gate?: boolean;
	back?: string;
};

export type FlowPhase = { id: string; title: string; sub: string; steps: FlowStep[] };

export type Tab = {
	id: string;
	num: string;
	label: string;
	subtitle: string;
	headerLeft: string;
	headerRight: string;
	columns?: Column[];
	links?: Link[];
	flow?: FlowPhase[];
	foot?: Line;
};

export const workspace = {
	eyebrow: 'My workspace',
	title: 'Interfaces, systems, and pipelines, built end to end.',
	subtext:
		'Three views of one workspace: how a feature goes from brief to shipped, how the design system keeps it consistent, and how delivery stays honest. AI does the hand-work. I govern the process.',
	tabs: [
		{
			id: 'product',
			num: '01',
			label: 'Product engineering',
			subtitle: 'Brief to shipped · AI in every step',
			headerLeft: 'Research to release · AI in every step',
			headerRight: 'AI is the hand · ◆ I govern the process',
			links: [
				{ from: 'research', to: 'arch' },
				{ from: 'arch', to: 'uidesign' }
			],
			columns: [
				{
					kind: 'notes',
					id: 'research',
					title: 'Research',
					lines: [
						{ text: 'requirements fail only when the system is already in production' },
						{
							text: 'Stakeholder interviews, production logs and a storyboard of the real job',
							bullet: true
						},
						{ text: 'clusters the findings · I pick the insight', ai: true }
					],
					note: { text: 'clusters the interview notes · I pick the insight', ai: true }
				},
				{
					kind: 'navtest',
					id: 'arch',
					title: 'Navigation test',
					badge: '5 models',
					selected: 0,
					note: { text: 'drafts the variants · users choose', ai: true },
					models: [
						{ label: 'Model 0: Side tree, collapsible rail' },
						{ label: 'Model 1: Top shell with dropdown menus' },
						{ label: 'Model 2: Custom business menus' },
						{ label: 'Model 3: Contextual sub-shell and breadcrumbs' },
						{ label: 'Model 4: Top navigation, strong breadcrumbs, Overview as gateway' }
					]
				},
				{
					kind: 'uidesign',
					id: 'uidesign',
					title: 'UI design',
					badge: 'one screen, six passes',
					selected: 1,
					steps: [
						{ n: '01', label: 'Sketch', caption: 'the job first' },
						{ n: '02', label: 'Structure', caption: 'AI drafts, I set the hierarchy', ai: true },
						{ n: '03', label: 'Prototype', caption: 'clickable flow' },
						{ n: '04', label: 'System', caption: 'real components' },
						{ n: '05', label: 'States', caption: 'AI drafts every edge state', ai: true },
						{ n: '06', label: 'Adapt', caption: 'the same screen on mobile' }
					]
				},
				{
					kind: 'shipped',
					title: 'Shipped',
					id: 'shipped',
					status: '0 open criticals before release',
					metrics: [
						{ value: '4', unit: 'systems shipped at Dataflow Security' },
						{ value: '2×', unit: 'GFOS innovation award (1st + 2nd)' }
					],
					gate: {
						text: 'ds-check blocks off-system UI, a11y-check (WCAG) passed ◆ a designer approves',
						ai: true
					}
				}
			]
		},
		{
			id: 'system',
			num: '02',
			label: 'Design system',
			subtitle: 'Core · local systems',
			headerLeft: 'Core · local systems',
			headerRight: 'One token moves · every component follows',
			links: [
				{ from: 'brand-1', to: 'core' },
				{ from: 'brand-2', to: 'core' },
				{ from: 'core', to: 'local' }
			],
			columns: [
				{
					kind: 'cards',
					id: 'brand',
					title: 'The digital implementation of the brand’s design language.',
					cards: [
						{ name: 'Token set', sub: 'The palette, made systematic' },
						{ name: 'Design language', sub: 'How to build branded experiences' }
					],
					note: { text: 'drafts the component docs · I review', ai: true }
				},
				{
					kind: 'tokens',
					id: 'core',
					title: 'Core system',
					badge: 'base for every situation',
					tags: ['Web', 'Terminal', 'Docs'],
					bullets: [
						'Look and feel',
						'Controls and states',
						'Common functions',
						'Guidelines and UI kits'
					],
					swatches: [
						{ name: '$accent', value: '#ae8963', hex: '#ae8963' },
						{ name: '$ink', value: '#232323', hex: '#232323' },
						{ name: '$paper', value: '#f1eee7', hex: '#f1eee7' },
						{ name: '$status', value: '#ff9100', hex: '#ff9100' }
					],
					note: {
						text: 'token-sync: a Figma change opens a PR, with a changelog for every team',
						ai: true
					}
				},
				{
					kind: 'local',
					id: 'local',
					title: 'Local systems',
					badge: 'extend the core',
					tags: ['Sites', 'Apps', 'WebApps', 'Cloud'],
					bullets: ['Accessibility', 'Customisations', 'Web components', 'iOS / Android support'],
					note: { text: 'drift-check: code that drifts from Figma is flagged', ai: true }
				}
			]
		},
		{
			id: 'ops',
			num: '03',
			label: 'Delivery & ops',
			subtitle: 'Delivery governance · live',
			headerLeft: 'Design governance · live',
			headerRight: 'Every gate is a human decision',
			flow: [
				{
					id: 'plan',
					title: 'Plan',
					sub: 'Unpack and assume',
					steps: [
						{
							id: 'plan-1',
							title: 'Map the system',
							sub: 'Who runs what, where it breaks, what it costs'
						},
						{
							id: 'plan-2',
							title: 'Success criteria',
							sub: 'Needs, goals, constraints, success criteria'
						}
					]
				},
				{
					id: 'build',
					title: 'Build',
					sub: 'Feedback session',
					steps: [
						{
							id: 'build-1',
							title: 'Find the leverage point',
							sub: 'AI clusters the findings, I spot the opportunity',
							ai: true
						},
						{
							id: 'build-2',
							title: 'Review and reflect',
							sub: 'Validate the concept against the brief'
						}
					]
				},
				{
					id: 'ship',
					title: 'Ship',
					sub: 'Solution',
					steps: [
						{
							id: 'ship-1',
							title: 'Make I° round',
							sub: 'AI drafts flows and tests, I shape the interactions',
							ai: true
						},
						{ id: 'ship-g1', title: 'Shaping the milestone?', sub: '', gate: true, back: 'ship' },
						{ id: 'ship-2', title: 'Make II° round', sub: 'Deploy, demo, evaluate, iterate' },
						{ id: 'ship-g2', title: 'Release looking alright?', sub: '', gate: true, back: 'ship' }
					]
				},
				{
					id: 'operate',
					title: 'Operate',
					sub: 'Testing and data',
					steps: [
						{
							id: 'op-1',
							title: 'QA',
							sub: 'AI checks accessibility and the system, I check the UX',
							ai: true
						},
						{
							id: 'op-2',
							title: 'Measure success',
							sub: 'AI digests the logs, I read the KPIs',
							ai: true
						}
					]
				}
			],
			foot: { text: 'CI digest (GitHub Actions): the week, summed up for the team', ai: true }
		}
	] satisfies Tab[]
};
