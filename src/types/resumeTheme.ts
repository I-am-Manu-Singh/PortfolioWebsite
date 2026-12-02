export type ResumeFormat = 'classic' | 'modern' | 'minimal' | 'executive' | 'compact' | 'two-column' | 'creative';

export type ResumeFontFamily = 'sans' | 'serif' | 'mono' | 'outfit';

export type ResumeFontSize = 'sm' | 'md' | 'lg';

export type ResumeSpacing = 'compact' | 'normal' | 'relaxed';

export type ResumeSkillStyle = 'table' | 'pills' | 'inline';

export type ResumeSectionId =
    | 'summary'
    | 'skills'
    | 'experiences'
    | 'projects'
    | 'education'
    | 'languages';

export interface ResumeThemeConfig {
    format: ResumeFormat;
    accentColor: string;
    fontFamily: ResumeFontFamily;
    fontSize: ResumeFontSize;
    spacing: ResumeSpacing;
    headerAlign: 'center' | 'left';
    showIcons: boolean;
    skillStyle: ResumeSkillStyle;
    paperTheme: 'auto' | 'light' | 'dark';
    sectionOrder: ResumeSectionId[];
    hiddenSections: ResumeSectionId[];
    sectionLabels: Record<ResumeSectionId, string>;
    repoLabel: string;
    playStoreLabel: string;
    appStoreLabel: string;
}

export interface ResumeEducationItem {
    degree: string;
    institution: string;
    period: string;
    details: string;
}

export interface ResumeProfileLink {
    label: string;
    url: string;
}

export interface ResumeProfileInfo {
    name: string;
    email: string;
    phone: string;
    links: ResumeProfileLink[];
    education: ResumeEducationItem[];
    languages: string[];
}

export const DEFAULT_RESUME_PROFILE: ResumeProfileInfo = {
    name: 'MANPREET SINGH',
    email: 'manpreetsinghkainth25@gmail.com',
    phone: '+91 7340007125',
    links: [
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/manpreet-singh001' },
        { label: 'GitHub', url: 'https://github.com/I-am-Manu-Singh' },
        { label: 'LeetCode', url: 'https://leetcode.com/u/manu_singh' },
    ],
    education: [
        {
            degree: 'MCA',
            institution: 'Shri Khushal Das University',
            period: '',
            details: 'CGPA: 8.1',
        },
        {
            degree: 'BCA',
            institution: 'Kalinga University',
            period: '',
            details: 'CGPA: 7.5',
        },
    ],
    languages: ['English (Fluent)', 'Hindi (Native)', 'Punjabi (Native)'],
};

export const DEFAULT_SECTION_LABELS: Record<ResumeSectionId, string> = {
    summary: 'Professional Summary',
    skills: 'Technical Skills Matrix',
    experiences: 'Professional Experience',
    projects: 'Key Technical Projects',
    education: 'Education',
    languages: 'Languages',
};

export const DEFAULT_RESUME_THEME: ResumeThemeConfig = {
    format: 'classic',
    accentColor: '#004f90',
    fontFamily: 'sans',
    fontSize: 'md',
    spacing: 'normal',
    headerAlign: 'center',
    showIcons: true,
    skillStyle: 'table',
    paperTheme: 'auto',
    sectionOrder: ['summary', 'skills', 'experiences', 'projects', 'education', 'languages'],
    hiddenSections: [],
    sectionLabels: { ...DEFAULT_SECTION_LABELS },
    repoLabel: 'Repository',
    playStoreLabel: 'Play Store',
    appStoreLabel: 'App Store',
};

export const ACCENT_COLOR_PRESETS: { name: string; value: string }[] = [
    { name: 'Oxford Navy', value: '#0f2942' },
    { name: 'Classic Blue', value: '#004f90' },
    { name: 'Forest', value: '#065f46' },
    { name: 'Indigo', value: '#3730a3' },
    { name: 'Burgundy', value: '#881337' },
    { name: 'Charcoal', value: '#1f2937' },
    { name: 'Deep Teal', value: '#115e59' },
    { name: 'Bronze', value: '#92400e' },
];

export const FORMAT_PRESETS: {
    id: ResumeFormat;
    label: string;
    description: string;
    defaults: Partial<ResumeThemeConfig>;
}[] = [
    {
        id: 'classic',
        label: 'Classic ATS',
        description: 'Centered header, crisp dividers, traditional matrix',
        defaults: {
            format: 'classic',
            headerAlign: 'center',
            skillStyle: 'table',
            spacing: 'normal',
            fontFamily: 'sans',
        },
    },
    {
        id: 'modern',
        label: 'Modern',
        description: 'Left-aligned header, pill badges, clean cards',
        defaults: {
            format: 'modern',
            headerAlign: 'left',
            skillStyle: 'pills',
            spacing: 'normal',
            fontFamily: 'outfit',
        },
    },
    {
        id: 'minimal',
        label: 'Minimal',
        description: 'Airy whitespace, subtle hairlines, no heavy borders',
        defaults: {
            format: 'minimal',
            headerAlign: 'left',
            skillStyle: 'inline',
            spacing: 'relaxed',
            fontFamily: 'sans',
            showIcons: false,
        },
    },
    {
        id: 'executive',
        label: 'Executive',
        description: 'Bold top accent bar, serif headings, authoritative',
        defaults: {
            format: 'executive',
            headerAlign: 'center',
            skillStyle: 'table',
            spacing: 'normal',
            fontFamily: 'serif',
        },
    },
    {
        id: 'compact',
        label: 'Compact 1-Page',
        description: 'Tight spacing, dense layout for maximum content',
        defaults: {
            format: 'compact',
            headerAlign: 'left',
            skillStyle: 'inline',
            spacing: 'compact',
            fontSize: 'sm',
        },
    },
    {
        id: 'two-column',
        label: 'Two-Column Sidebar',
        description: 'Skills, Education & Languages in left sidebar; Experience & Projects on right',
        defaults: {
            format: 'two-column',
            headerAlign: 'left',
            skillStyle: 'pills',
            spacing: 'normal',
            fontFamily: 'sans',
        },
    },
    {
        id: 'creative',
        label: 'Creative Tech',
        description: 'Bold colored header banner, modern pills & crisp cards',
        defaults: {
            format: 'creative',
            headerAlign: 'left',
            skillStyle: 'pills',
            spacing: 'normal',
            fontFamily: 'outfit',
        },
    },
];

export const SECTION_LABELS: Record<ResumeSectionId, string> = {
    summary: 'Professional Summary',
    skills: 'Technical Skills',
    experiences: 'Experience',
    projects: 'Projects',
    education: 'Education',
    languages: 'Languages',
};
