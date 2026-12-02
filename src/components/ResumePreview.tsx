import { useTheme } from '../context/ThemeContext';
import { RESUME_DRIVE_URL } from '../config/links';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, Download, ExternalLink, Briefcase, Code2, Sun, Moon, FolderGit2, 
    GraduationCap, Globe2, FileText, CheckCircle2, ChevronDown, 
    Printer, FileSpreadsheet, FileCode, Edit3, Palette
} from 'lucide-react';
import { resumesList, type ResumeData } from '../data/resumesData';
import ResumeEditorPanel from './ResumeEditorPanel';
import {
    type ResumeThemeConfig,
    type ResumeProfileInfo,
    type ResumeSectionId,
    DEFAULT_RESUME_THEME,
    DEFAULT_RESUME_PROFILE,
    DEFAULT_SECTION_LABELS,
} from '../types/resumeTheme';

interface ResumePreviewProps {
    isOpen: boolean;
    onClose: () => void;
    initialResumeId?: string;
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ isOpen, onClose, initialResumeId }) => {
    const { theme, toggleTheme } = useTheme();
    const [selectedResumeId, setSelectedResumeId] = useState<string>(initialResumeId || 'sde');

    React.useEffect(() => {
        if (isOpen && initialResumeId) {
            setSelectedResumeId(initialResumeId);
        }
    }, [isOpen, initialResumeId]);
    const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');
    const [isExportMenuOpen, setIsExportMenuOpen] = useState<boolean>(false);
    const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
    const [editorTab, setEditorTab] = useState<'content' | 'theme' | 'json' | 'jd'>('content');

    // Persisted custom resumes, profile info, and theme config
    const [customResumes, setCustomResumes] = useState<Record<string, ResumeData>>(() => {
        try {
            const saved = localStorage.getItem('portfolio_custom_resumes');
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });

    const [profileInfo, setProfileInfo] = useState<ResumeProfileInfo>(() => {
        try {
            const saved = localStorage.getItem('portfolio_resume_profile');
            return saved ? { ...DEFAULT_RESUME_PROFILE, ...JSON.parse(saved) } : DEFAULT_RESUME_PROFILE;
        } catch {
            return DEFAULT_RESUME_PROFILE;
        }
    });

    const [themeConfig, setThemeConfig] = useState<ResumeThemeConfig>(() => {
        try {
            const saved = localStorage.getItem('portfolio_resume_theme');
            return saved ? { ...DEFAULT_RESUME_THEME, ...JSON.parse(saved) } : DEFAULT_RESUME_THEME;
        } catch {
            return DEFAULT_RESUME_THEME;
        }
    });

    React.useEffect(() => {
        try {
            localStorage.setItem('portfolio_custom_resumes', JSON.stringify(customResumes));
        } catch { /* ignore */ }
    }, [customResumes]);

    React.useEffect(() => {
        try {
            localStorage.setItem('portfolio_resume_profile', JSON.stringify(profileInfo));
        } catch { /* ignore */ }
    }, [profileInfo]);

    React.useEffect(() => {
        try {
            localStorage.setItem('portfolio_resume_theme', JSON.stringify(themeConfig));
        } catch { /* ignore */ }
    }, [themeConfig]);

    // Find the currently selected resume dynamically (with custom overrides)
    const baseResume: ResumeData = resumesList.find(r => r.id === selectedResumeId) || resumesList[0];
    const activeResume: ResumeData = customResumes[selectedResumeId] || baseResume;
    const drivePdfUrl = RESUME_DRIVE_URL;

    const handleUpdateResume = (updated: ResumeData) => {
        setCustomResumes(prev => ({ ...prev, [selectedResumeId]: updated }));
    };

    const handleResetResume = () => {
        setCustomResumes(prev => {
            const next = { ...prev };
            delete next[selectedResumeId];
            return next;
        });
        setProfileInfo(DEFAULT_RESUME_PROFILE);
    };

    const handleResetTheme = () => {
        setThemeConfig(DEFAULT_RESUME_THEME);
    };

    // Completely hide main navbar and lock background scroll when resume modal is open
    React.useEffect(() => {
        const nav = document.querySelector("nav");
        if (isOpen) {
            if (nav) nav.style.display = "none";
            document.body.style.overflow = "hidden";
        } else {
            if (nav) nav.style.display = "";
            document.body.style.overflow = "";
        }
        return () => {
            if (nav) nav.style.display = "";
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    // Helper to format text with **bold** into safe JSX
    const renderFormattedText = (text: string) => {
        const parts = text.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return (
                    <strong key={index} className="font-bold text-text">
                        {part.slice(2, -2)}
                    </strong>
                );
            }
            return <span key={index}>{part}</span>;
        });
    };

    // Full standalone HTML builder guarantees EVERY section is included:
    // 1. Header (Name, Phone, Email, Profiles, Specialization Track)
    // 2. Summary
    // 3. Technical Skills Matrix
    // 4. Professional Experience with Highlights
    // 5. Technical Projects with Highlights
    // 6. Education
    // 7. Languages
    const buildFullResumeHtml = (current: ResumeData) => {
        const accent = themeConfig.accentColor || '#004f90';
        const align = themeConfig.headerAlign || 'center';
        const fontStack =
            themeConfig.fontFamily === 'serif'
                ? "Georgia, 'Times New Roman', serif"
                : themeConfig.fontFamily === 'mono'
                    ? "'Courier New', Courier, monospace"
                    : "'Calibri', 'Helvetica Neue', Arial, sans-serif";
        const getLabel = (id: ResumeSectionId) =>
            (themeConfig.sectionLabels?.[id] ?? DEFAULT_SECTION_LABELS[id]).toUpperCase();

        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${profileInfo.name.replace(/\s+/g, '_')}_${current.id.toUpperCase()}_Resume</title>
    <style>
        @page { size: A4; margin: 10mm 12mm; }
        * { box-sizing: border-box; }
        body { font-family: ${fontStack}; color: #111111; line-height: 1.35; font-size: 9.5pt; margin: 0; padding: 12pt; background: #ffffff; }
        .resume-header { text-align: ${align}; border-bottom: 2pt solid ${accent}; padding-bottom: 6pt; margin-bottom: 8pt; }
        .candidate-name { font-size: 22pt; text-align: ${align}; color: ${accent}; font-weight: bold; letter-spacing: 0.5pt; margin: 0 0 3pt 0; text-transform: uppercase; }
        .contact-details { text-align: ${align}; font-size: 8.5pt; color: #222222; margin: 0 0 4pt 0; font-family: monospace; }
        .track-title { text-align: ${align}; font-size: 10pt; font-weight: bold; color: ${accent}; text-transform: uppercase; letter-spacing: 1.5pt; margin: 2pt 0 0 0; }
        .section-header { font-size: 10.5pt; border-bottom: 1.2pt solid ${accent}; color: ${accent}; margin: 9pt 0 4pt 0; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5pt; }
        .item-role { font-size: 9.5pt; margin: 0; color: #000000; font-weight: bold; }
        .item-company { color: #333333; font-weight: 600; font-style: italic; }
        .item-date { float: right; font-weight: bold; font-size: 8.5pt; color: #333333; }
        .clear { clear: both; }
        p { margin: 2pt 0 5pt 0; text-align: justify; }
        ul { margin: 2pt 0 5pt 0; padding-left: 15pt; }
        li { margin-bottom: 2pt; text-align: justify; }
        strong { color: #000000; font-weight: bold; }
        .skills-table { width: 100%; border-collapse: collapse; margin-top: 3pt; font-size: 9pt; }
        .skills-table td { padding: 2pt 0; vertical-align: top; }
        .skills-category { font-weight: bold; width: 26%; color: #000000; }
        .footer-table { width: 100%; border-collapse: collapse; margin-top: 3pt; }
        .footer-table td { width: 50%; vertical-align: top; font-size: 9.5pt; }
        .contact-details a { color: ${accent}; text-decoration: underline; font-weight: 500; }
        .badge-link { display: inline-block; font-size: 7.5pt; font-family: monospace; background: #f0f4f8; border: 1px solid #c2d4e5; color: ${accent}; padding: 1pt 4pt; border-radius: 3pt; text-decoration: none; margin-left: 4pt; font-weight: 600; vertical-align: middle; }
    </style>
</head>
<body>
    <div class="resume-header">
        <div class="candidate-name">${profileInfo.name}</div>
        <div class="contact-details">
            <a href="mailto:${profileInfo.email}">${profileInfo.email}</a> &nbsp;|&nbsp; 
            <span>${profileInfo.phone}</span>${profileInfo.links.map(l => ` &nbsp;|&nbsp; <a href="${l.url}" target="_blank">${l.label}</a>`).join('')}
        </div>
        <div class="track-title">${current.title.toUpperCase()}</div>
    </div>

    ${!themeConfig.hiddenSections.includes('summary') ? `
    <div class="section-header">${getLabel('summary')}</div>
    <p>${current.summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>` : ''}

    ${!themeConfig.hiddenSections.includes('skills') ? `
    <div class="section-header">${getLabel('skills')}</div>
    <table class="skills-table">
        ${current.skills.map(s => `
            <tr>
                <td class="skills-category">${s.category}:</td>
                <td>${s.items.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</td>
            </tr>
        `).join('')}
    </table>` : ''}

    <div class="section-header">PROFESSIONAL EXPERIENCE</div>
    ${current.experiences.map(e => `
        <div style="margin-bottom: 5.5pt;">
            <span class="item-date">${e.period}</span>
            <div class="item-role">
                ${e.role} — <span class="item-company">${e.company}</span>
                ${e.playStore ? `<a href="${e.playStore}" target="_blank" class="badge-link">&#9658; Play Store</a>` : ""}
                ${e.appStore ? `<a href="${e.appStore}" target="_blank" class="badge-link">&#63743; App Store</a>` : ""}
            </div>
            <div class="clear"></div>
            <ul>
                ${e.highlights.map(h => `<li>${h.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`).join('')}
            </ul>
        </div>
    `).join('')}

    <div class="section-header">KEY TECHNICAL PROJECTS</div>
    ${current.projects.map(p => `
        <div style="margin-bottom: 5pt;">
            <div class="item-role">
                ${p.name}
                ${p.repo ? `<a href="${p.repo}" target="_blank" class="badge-link">&#128279; GitHub Repo</a>` : ""}
            </div>
            <ul>
                ${p.highlights.map(h => `<li>${h.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`).join('')}
            </ul>
        </div>
    `).join('')}

    <div class="section-header">EDUCATION & LANGUAGES</div>
    <table class="footer-table">
        <tr>
            <td><strong>MCA:</strong> Shri Khushal Das University (CGPA: 8.1)<br><strong>BCA:</strong> Kalinga University (CGPA: 7.5)</td>
            <td><strong>Languages:</strong> English (Fluent), Hindi (Native), Punjabi (Native)</td>
        </tr>
    </table>
</body>
</html>`;
    };

    // 1. Export as PDF (Clean 1-Page / 2-Page dedicated print window with full Header & Footer)
    const exportAsPDF = () => {
        const current = activeResume;
        const html = buildFullResumeHtml(current) + `
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.focus();
                    window.print();
                }, 300);
            };
        </script>`;

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.open();
            printWindow.document.write(html);
            printWindow.document.close();
        } else {
            // Fallback: save as HTML printable file directly
            const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Manpreet_Singh_${current.id.toUpperCase()}_Resume.html`;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 150);
        }
    };

    // 2. Export as Word (.doc) with complete Header, Contact, Summary, Skills, Experience, Projects, Education, Languages
    const exportAsWord = () => {
        const current = activeResume;
        const wordHtml = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>${current.title} - Manpreet Singh Resume</title>
            <style>
                body { font-family: 'Calibri', 'Arial', sans-serif; line-height: 1.35; color: #111; font-size: 10pt; }
                h1 { font-size: 22pt; text-align: center; color: #004f90; margin-bottom: 3pt; text-transform: uppercase; font-weight: bold; }
                .subtitle { text-align: center; font-size: 9pt; color: #444; margin-bottom: 4pt; font-family: monospace; }
                .track { text-align: center; font-size: 10.5pt; color: #004f90; font-weight: bold; margin-bottom: 12pt; text-transform: uppercase; letter-spacing: 1.5pt; }
                h2 { font-size: 11pt; border-bottom: 1.5pt solid #004f90; color: #004f90; margin-top: 10pt; margin-bottom: 4pt; text-transform: uppercase; font-weight: bold; }
                h3 { font-size: 10pt; margin-bottom: 2pt; color: #111; font-weight: bold; }
                p, li { font-size: 9.5pt; text-align: justify; }
                ul { margin-top: 2pt; margin-bottom: 5pt; padding-left: 18pt; }
                .company { color: #444; font-style: italic; font-weight: bold; }
                .period { float: right; font-weight: bold; color: #333; }
                .clear { clear: both; }
                table { width: 100%; border-collapse: collapse; margin-top: 2pt; }
                td { padding: 2.5pt 0; vertical-align: top; font-size: 9.5pt; }
                .cat { font-weight: bold; width: 26%; }
            </style>
            </head><body>
            <h1>MANPREET SINGH</h1>
            <div class='subtitle'>
                <a href='mailto:manpreetsinghkainth25@gmail.com'>manpreetsinghkainth25@gmail.com</a> | 
                <span>+91 7340007125</span> | 
                <a href='https://www.linkedin.com/in/manpreet-singh001'>LinkedIn</a> | 
                <a href='https://github.com/I-am-Manu-Singh'>GitHub</a> | 
                <a href='https://leetcode.com/u/manu_singh'>LeetCode</a>
            </div>
            <div class='track'>${current.title.toUpperCase()}</div>

            <h2>PROFESSIONAL SUMMARY</h2>
            <p>${current.summary.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</p>

            <h2>TECHNICAL SKILLS MATRIX</h2>
            <table>
                ${current.skills.map(s => `
                    <tr>
                        <td class='cat'><b>${s.category}:</b></td>
                        <td>${s.items.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</td>
                    </tr>
                `).join('')}
            </table>

            <h2>PROFESSIONAL EXPERIENCE</h2>
            ${current.experiences.map(e => `
                <div style="margin-bottom: 6pt;">
                    <span class='period'>${e.period}</span>
                    <h3>
                        ${e.role} — <span class='company'>${e.company}</span>
                        ${e.playStore ? `<a href='${e.playStore}' style='font-size: 8pt; color: #004f90; margin-left: 4pt;'>[Play Store]</a>` : ""}
                        ${e.appStore ? `<a href='${e.appStore}' style='font-size: 8pt; color: #004f90; margin-left: 4pt;'>[App Store]</a>` : ""}
                    </h3>
                    <div class='clear'></div>
                    <ul>
                        ${e.highlights.map(h => `<li>${h.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}

            <h2>KEY TECHNICAL PROJECTS</h2>
            ${current.projects.map(p => `
                <div style="margin-bottom: 5pt;">
                    <h3>
                        ${p.name}
                        ${p.repo ? `<a href='${p.repo}' style='font-size: 8pt; color: #004f90; margin-left: 4pt;'>[GitHub Repo]</a>` : ""}
                    </h3>
                    <ul>
                        ${p.highlights.map(h => `<li>${h.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}

            <h2>EDUCATION & LANGUAGES</h2>
            <p><b>MCA:</b> Shri Khushal Das University (CGPA: 8.1) &nbsp;|&nbsp; <b>BCA:</b> Kalinga University (CGPA: 7.5)</p>
            <p><b>Languages:</b> English (Fluent), Hindi (Native), Punjabi (Native)</p>
            </body></html>
        `;

        const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Manpreet_Singh_${current.id.toUpperCase()}_Resume.doc`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 150);
    };

    // 3. Export as CSV with Header, Summary, Skills, Experience, Projects, Education, and Languages
    const exportAsCSV = () => {
        const current = activeResume;
        const rows: string[][] = [
            ['Section', 'Category / Role / Entity', 'Details / Content'],
            ['Header', 'Full Name', 'Manpreet Singh'],
            ['Header', 'Email Address', 'manpreetsinghkainth25@gmail.com'],
            ['Header', 'Phone Number', '+91 7340007125'],
            ['Header', 'Specialization Track', current.title],
            ['Header', 'LinkedIn Profile', 'https://www.linkedin.com/in/manpreet-singh001'],
            ['Header', 'GitHub Profile', 'https://github.com/I-am-Manu-Singh'],
            ['Header', 'LeetCode Profile', 'https://leetcode.com/u/manu_singh'],
            ['Summary', 'Professional Summary', `"${current.summary.replace(/"/g, '""').replace(/\*\*/g, '')}"`],
        ];

        current.skills.forEach(s => {
            rows.push(['Skills Matrix', s.category, `"${s.items.replace(/"/g, '""').replace(/\*\*/g, '')}"`]);
        });

        current.experiences.forEach(e => {
            rows.push(['Experience', `${e.role} at ${e.company} (${e.period})`, `"${e.highlights.join(' | ').replace(/"/g, '""').replace(/\*\*/g, '')}"`]);
        });

        current.projects.forEach(p => {
            rows.push(['Key Projects', p.name, `"${p.highlights.join(' | ').replace(/"/g, '""').replace(/\*\*/g, '')}"`]);
        });

        rows.push(['Education', 'Master of Computer Applications (MCA)', 'Shri Khushal Das University (CGPA: 8.1)']);
        rows.push(['Education', 'Bachelor of Computer Applications (BCA)', 'Kalinga University (CGPA: 7.5)']);
        rows.push(['Languages', 'Fluent / Native Languages', 'English (Fluent), Hindi (Native), Punjabi (Native)']);

        const csvContent = rows.map(r => r.join(',')).join('\r\n');
        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Manpreet_Singh_${current.id}_Resume.csv`;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 150);
    };

    // 4. Export as JSON with Full Schema
    const exportAsJSON = () => {
        const current = activeResume;
        const fullPayload = {
            header: {
                name: "Manpreet Singh",
                email: "manpreetsinghkainth25@gmail.com",
                phone: "+91 7340007125",
                track: current.title,
                profiles: [
                    { network: "LinkedIn", url: "https://www.linkedin.com/in/manpreet-singh001" },
                    { network: "GitHub", url: "https://github.com/I-am-Manu-Singh" },
                    { network: "LeetCode", url: "https://leetcode.com/u/manu_singh" }
                ]
            },
            summary: current.summary.replace(/\*\*/g, ''),
            skillsMatrix: current.skills.map(s => ({ category: s.category, items: s.items.replace(/\*\*/g, '') })),
            experience: current.experiences.map(e => ({
                role: e.role,
                company: e.company,
                period: e.period,
                playStore: e.playStore,
                appStore: e.appStore,
                highlights: e.highlights.map(h => h.replace(/\*\*/g, ''))
            })),
            projects: current.projects.map(p => ({
                name: p.name,
                repo: p.repo,
                highlights: p.highlights.map(h => h.replace(/\*\*/g, ''))
            })),
            education: [
                { degree: "MCA", institution: "Shri Khushal Das University", cgpa: "8.1" },
                { degree: "BCA", institution: "Kalinga University", cgpa: "7.5" }
            ],
            languages: ["English (Fluent)", "Hindi (Native)", "Punjabi (Native)"]
        };

        const blob = new Blob([JSON.stringify(fullPayload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Manpreet_Singh_${current.id}_Resume.json`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 150);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[99990] print:hidden"
                    />

                    {/* Modal Dialog with z-[99999] so it floats above top navbar */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: 15 }}
                        className="fixed inset-1 sm:inset-2 bg-dark-card border border-white/10 rounded-2xl shadow-2xl z-[99999] flex flex-col overflow-hidden text-text print:static print:inset-0 print:border-0 print:bg-white print:text-black"
                    >
                        {/* Header Bar */}
                        <div className="flex flex-wrap items-center justify-between p-4 md:px-6 border-b border-dark bg-dark-card gap-3 print:hidden">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-primary/15 text-primary border border-primary/25">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-lg md:text-xl font-bold text-text font-outfit">
                                            Interactive ATS Resumes
                                        </h2>
                                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-semibold">
                                            7 Domain Profiles
                                        </span>
                                    </div>
                                    <p className="text-xs text-text-muted font-mono hidden sm:block">
                                        Tailored specifically for SDE, Mobile, Full-Stack, Backend, & AI/ML
                                    </p>
                                </div>
                            </div>

                            {/* View Switcher & Export Menu */}
                            <div className="flex items-center gap-2">
                                <div className="flex rounded-lg bg-dark border border-dark p-0.5 text-xs font-mono">
                                    <button
                                        onClick={() => setViewMode('interactive')}
                                        className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                                            viewMode === 'interactive' 
                                                ? 'bg-primary text-white shadow font-semibold' 
                                                : 'text-text-muted hover:text-text'
                                        }`}
                                    >
                                        Live Interactive
                                    </button>
                                    <button
                                        onClick={() => setViewMode('pdf')}
                                        className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                                            viewMode === 'pdf' 
                                                ? 'bg-primary text-white shadow font-semibold' 
                                                : 'text-text-muted hover:text-text'
                                        }`}
                                    >
                                        PDF View
                                    </button>
                                </div>

                                {viewMode === 'interactive' && (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={() => {
                                                if (isEditorOpen && editorTab === 'content') {
                                                    setIsEditorOpen(false);
                                                } else {
                                                    setEditorTab('content');
                                                    setIsEditorOpen(true);
                                                }
                                            }}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer border ${
                                                isEditorOpen && editorTab === 'content'
                                                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                                                    : 'bg-dark border-dark text-text-muted hover:text-text'
                                            }`}
                                            title="Open Resume Content Editor"
                                        >
                                            <Edit3 size={13} />
                                            <span className="hidden sm:inline">Edit</span>
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (isEditorOpen && editorTab === 'theme') {
                                                    setIsEditorOpen(false);
                                                } else {
                                                    setEditorTab('theme');
                                                    setIsEditorOpen(true);
                                                }
                                            }}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer border ${
                                                isEditorOpen && editorTab === 'theme'
                                                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                                                    : 'bg-dark border-dark text-text-muted hover:text-text'
                                            }`}
                                            title="Open Resume Theme & Format Styler"
                                        >
                                            <Palette size={13} />
                                            <span className="hidden sm:inline">Styler</span>
                                        </button>
                                    </div>
                                )}

                                {/* Save / Export Dropdown */}
                                <div className="relative">
                                    <button
                                        onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-primary hover:bg-primary-light text-white rounded-lg transition-colors text-xs font-mono font-medium shadow-md shadow-primary/20 cursor-pointer"
                                    >
                                        <Download size={14} />
                                        <span>Save / Export</span>
                                        <ChevronDown size={14} className={`transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isExportMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-64 bg-dark-card border border-white/20 rounded-xl shadow-2xl py-2 z-[100000] ring-1 ring-black/10">
                                            <div className="px-3.5 py-1 text-[10px] font-mono uppercase text-text-muted border-b border-dark mb-1">
                                                Export: {activeResume.title}
                                            </div>
                                            <button
                                                onClick={() => { exportAsPDF(); setIsExportMenuOpen(false); }}
                                                className="w-full px-3.5 py-2 text-left text-xs font-mono text-text hover:bg-dark flex items-center gap-2.5 transition-colors cursor-pointer"
                                            >
                                                <Printer size={14} className="text-primary" />
                                                <span>Print / Save as PDF (All Sections)</span>
                                            </button>
                                            <button
                                                onClick={() => { exportAsWord(); setIsExportMenuOpen(false); }}
                                                className="w-full px-3.5 py-2 text-left text-xs font-mono text-text hover:bg-dark flex items-center gap-2.5 transition-colors cursor-pointer"
                                            >
                                                <FileText size={14} className="text-blue-500" />
                                                <span>Save as Word (.doc)</span>
                                            </button>
                                            <button
                                                onClick={() => { exportAsCSV(); setIsExportMenuOpen(false); }}
                                                className="w-full px-3.5 py-2 text-left text-xs font-mono text-text hover:bg-dark flex items-center gap-2.5 transition-colors cursor-pointer"
                                            >
                                                <FileSpreadsheet size={14} className="text-emerald-500" />
                                                <span>Export as CSV</span>
                                            </button>
                                            <button
                                                onClick={() => { exportAsJSON(); setIsExportMenuOpen(false); }}
                                                className="w-full px-3.5 py-2 text-left text-xs font-mono text-text hover:bg-dark flex items-center gap-2.5 transition-colors cursor-pointer"
                                            >
                                                <FileCode size={14} className="text-amber-500" />
                                                <span>Export as JSON</span>
                                            </button>
                                            <div className="my-1 border-t border-dark" />
                                            <a
                                                href={drivePdfUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                onClick={() => setIsExportMenuOpen(false)}
                                                className="w-full px-3.5 py-2 text-left text-xs font-mono text-text hover:bg-dark flex items-center gap-2.5 transition-colors"
                                            >
                                                <ExternalLink size={14} className="text-secondary" />
                                                <span>Open Google Drive PDF</span>
                                            </a>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={toggleTheme}
                                    className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-dark transition-colors border border-transparent hover:border-dark cursor-pointer"
                                    aria-label="Toggle Theme"
                                    title="Toggle Light / Dark Theme"
                                >
                                    {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                                </button>

                                <button
                                    onClick={onClose}
                                    className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-dark transition-colors cursor-pointer"
                                    aria-label="Close Preview"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Domain Tracks Tab Bar */}
                        <div className="flex items-center gap-1.5 px-4 py-2.5 bg-dark border-b border-dark overflow-x-auto no-scrollbar print:hidden">
                            {resumesList.map((res) => {
                                const isSelected = res.id === selectedResumeId;
                                return (
                                    <button
                                        key={res.id}
                                        onClick={() => setSelectedResumeId(res.id)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                                            isSelected
                                                ? 'bg-primary text-white shadow-md shadow-primary/25 font-semibold'
                                                : 'text-text-muted hover:text-text hover:bg-dark-card'
                                        }`}
                                    >
                                        {isSelected && <CheckCircle2 size={12} />}
                                        <span>{res.title}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Modal Body / Split-Pane Editor + Viewer */}
                        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                            {isEditorOpen && viewMode === 'interactive' && (
                                <ResumeEditorPanel
                                    activeTab={editorTab}
                                    onTabChange={setEditorTab}
                                    resume={activeResume}
                                    onUpdateResume={handleUpdateResume}
                                    profile={profileInfo}
                                    onUpdateProfile={setProfileInfo}
                                    themeConfig={themeConfig}
                                    onUpdateTheme={setThemeConfig}
                                    onResetResume={handleResetResume}
                                    onResetTheme={handleResetTheme}
                                    onImportJson={(imported) => handleUpdateResume(imported)}
                                />
                            )}

                        <div className="flex-1 overflow-y-auto p-2 md:p-4 bg-dark custom-scrollbar print:p-0 print:overflow-visible">
                            {viewMode === 'pdf' ? (
                                <div className="w-full h-full min-h-[600px] rounded-2xl overflow-hidden border border-white/10 bg-white flex flex-col">
                                    <div className="p-3 bg-dark border-b border-dark flex items-center justify-between text-xs font-mono text-text-muted">
                                        <span>Live Compiled Print Preview: {activeResume.title}</span>
                                        <button
                                            onClick={exportAsPDF}
                                            className="text-primary hover:underline flex items-center gap-1 cursor-pointer"
                                        >
                                            <Printer size={12} />
                                            <span>Print / Save as PDF</span>
                                        </button>
                                    </div>
                                    <iframe
                                        srcDoc={buildFullResumeHtml(activeResume)}
                                        title={`${activeResume.title} Live Print Preview`}
                                        className="w-full flex-1 border-0 bg-white"
                                    />
                                </div>
                            ) : (() => {
                                const isLightPaper = themeConfig.paperTheme === 'light';
                                const isDarkPaper = themeConfig.paperTheme === 'dark' || (themeConfig.paperTheme === 'auto' && theme === 'dark');
                                const paperBg = isLightPaper
                                    ? 'bg-white text-slate-900 border-slate-200'
                                    : isDarkPaper
                                        ? 'bg-slate-900 text-slate-100 border-slate-800'
                                        : 'bg-white text-slate-900 border-slate-200';
                                const mutedText = isDarkPaper ? 'text-slate-300' : 'text-slate-600';
                                const cardBg = isDarkPaper ? 'bg-slate-800/70 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900';
                                const effectiveAccent = isDarkPaper ? '#60a5fa' : themeConfig.accentColor;
                                const fontClass =
                                    themeConfig.fontFamily === 'serif'
                                        ? 'font-serif'
                                        : themeConfig.fontFamily === 'mono'
                                            ? 'font-mono'
                                            : themeConfig.fontFamily === 'outfit'
                                                ? 'font-outfit'
                                                : 'font-sans';
                                const spacingClass =
                                    themeConfig.spacing === 'compact'
                                        ? 'space-y-4 p-5 md:p-7'
                                        : themeConfig.spacing === 'relaxed'
                                            ? 'space-y-10 p-7 md:p-12'
                                            : 'space-y-7 p-6 md:p-10';
                                const sizeClass =
                                    themeConfig.fontSize === 'sm'
                                        ? 'text-xs'
                                        : themeConfig.fontSize === 'lg'
                                            ? 'text-sm md:text-base'
                                            : 'text-xs md:text-sm';

                                const getSectionTitle = (secId: ResumeSectionId) =>
                                    themeConfig.sectionLabels?.[secId] ?? DEFAULT_SECTION_LABELS[secId];

                                const renderSection = (secId: ResumeSectionId) => {
                                    if (themeConfig.hiddenSections.includes(secId)) return null;

                                    switch (secId) {
                                        case 'summary':
                                            return (
                                                <div key="summary" className="space-y-2">
                                                    <h3
                                                        className="text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 pb-1 border-b"
                                                        style={{ color: themeConfig.accentColor, borderColor: `${themeConfig.accentColor}33` }}
                                                    >
                                                        {themeConfig.showIcons && <Code2 size={15} />}
                                                        <span>{getSectionTitle('summary')}</span>
                                                    </h3>
                                                    <p className={`${sizeClass} ${mutedText} leading-relaxed print:text-black`}>
                                                        {renderFormattedText(activeResume.summary)}
                                                    </p>
                                                </div>
                                            );

                                        case 'skills':
                                            return (
                                                <div key="skills" className="space-y-2.5">
                                                    <h3
                                                        className="text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 pb-1 border-b"
                                                        style={{ color: themeConfig.accentColor, borderColor: `${themeConfig.accentColor}33` }}
                                                    >
                                                        {themeConfig.showIcons && <Code2 size={15} />}
                                                        <span>{getSectionTitle('skills')}</span>
                                                    </h3>
                                                    {themeConfig.skillStyle === 'pills' ? (
                                                        <div className="space-y-2.5">
                                                            {activeResume.skills.map((s, idx) => (
                                                                <div key={idx} className="space-y-1">
                                                                    <div className="text-xs font-mono font-bold">{s.category}</div>
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {s.items.split(',').map((item, i) => (
                                                                            <span
                                                                                key={i}
                                                                                className="px-2 py-0.5 rounded-md text-[11px] font-mono border"
                                                                                style={{
                                                                                    borderColor: `${themeConfig.accentColor}40`,
                                                                                    backgroundColor: `${themeConfig.accentColor}12`,
                                                                                    color: isLightPaper ? '#1e293b' : undefined,
                                                                                }}
                                                                            >
                                                                                {item.trim()}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : themeConfig.skillStyle === 'inline' ? (
                                                        <div className="space-y-1">
                                                            {activeResume.skills.map((s, idx) => (
                                                                <div key={idx} className={`${sizeClass} leading-relaxed`}>
                                                                    <span className="font-bold">{s.category}: </span>
                                                                    <span className={mutedText}>{renderFormattedText(s.items)}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {activeResume.skills.map((s, idx) => (
                                                                <div key={idx} className={`p-3.5 rounded-xl border space-y-1 print:border-0 print:p-0 ${cardBg}`}>
                                                                    <div className="text-xs font-mono font-bold">{s.category}</div>
                                                                    <div className={`text-xs ${mutedText} leading-relaxed font-mono`}>
                                                                        {renderFormattedText(s.items)}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            );

                                        case 'experiences':
                                            return (
                                                <div key="experiences" className="space-y-3">
                                                    <h3
                                                        className="text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 pb-1 border-b"
                                                        style={{ color: themeConfig.accentColor, borderColor: `${themeConfig.accentColor}33` }}
                                                    >
                                                        {themeConfig.showIcons && <Briefcase size={15} />}
                                                        <span>{getSectionTitle('experiences')}</span>
                                                    </h3>
                                                    <div className="space-y-4">
                                                        {activeResume.experiences.map((exp, idx) => (
                                                            <div
                                                                key={idx}
                                                                className={`p-4 rounded-xl border transition-colors space-y-2 print:border-0 print:p-0 ${
                                                                    themeConfig.format === 'minimal' || themeConfig.format === 'classic'
                                                                        ? 'border-transparent bg-transparent px-0 py-1.5'
                                                                        : themeConfig.format === 'modern'
                                                                            ? `border-l-4 rounded-l-none ${cardBg}`
                                                                            : cardBg
                                                                }`}
                                                                style={themeConfig.format === 'modern' ? { borderLeftColor: themeConfig.accentColor } : undefined}
                                                            >
                                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                                                    <div>
                                                                        <h4 className="text-base font-bold font-outfit print:text-black">
                                                                            {exp.role}
                                                                        </h4>
                                                                        <div className="text-xs font-mono font-semibold" style={{ color: themeConfig.accentColor }}>
                                                                            {exp.company}
                                                                        </div>
                                                                    </div>
                                                                    <span className={`text-xs font-mono px-2.5 py-1 rounded-md self-start sm:self-auto border print:bg-transparent print:p-0 ${mutedText} ${cardBg}`}>
                                                                        {exp.period}
                                                                    </span>
                                                                </div>

                                                                {(exp.playStore || exp.appStore || (exp.links && exp.links.length > 0)) && (
                                                                    <div className="flex flex-wrap items-center gap-2 pt-0.5 print:hidden">
                                                                        {exp.playStore && (
                                                                            <a
                                                                                href={exp.playStore}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-mono hover:bg-emerald-500/25 transition-colors"
                                                                            >
                                                                                <ExternalLink size={12} /> {themeConfig.playStoreLabel || 'Play Store'}
                                                                            </a>
                                                                        )}
                                                                        {exp.appStore && (
                                                                            <a
                                                                                href={exp.appStore}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-600 dark:text-blue-300 text-xs font-mono hover:bg-blue-500/25 transition-colors"
                                                                            >
                                                                                <ExternalLink size={12} /> {themeConfig.appStoreLabel || 'App Store'}
                                                                            </a>
                                                                        )}
                                                                        {(exp.links || []).map((lnk, lIdx) => (
                                                                            <a
                                                                                key={lIdx}
                                                                                href={lnk.url}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono transition-colors"
                                                                                style={{
                                                                                    borderColor: `${effectiveAccent}50`,
                                                                                    color: effectiveAccent,
                                                                                    backgroundColor: `${effectiveAccent}15`,
                                                                                }}
                                                                            >
                                                                                <ExternalLink size={12} /> {lnk.label}
                                                                            </a>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                <ul className={`space-y-1 ${sizeClass} ${mutedText} list-disc list-inside print:text-black`}>
                                                                    {exp.highlights.map((hl, hIdx) => (
                                                                        <li key={hIdx} className="leading-relaxed">
                                                                            {renderFormattedText(hl)}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );

                                        case 'projects':
                                            return (
                                                <div key="projects" className="space-y-3">
                                                    <h3
                                                        className="text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 pb-1 border-b"
                                                        style={{ color: themeConfig.accentColor, borderColor: `${themeConfig.accentColor}33` }}
                                                    >
                                                        {themeConfig.showIcons && <FolderGit2 size={15} />}
                                                        <span>{getSectionTitle('projects')}</span>
                                                    </h3>
                                                    <div className="space-y-3.5">
                                                        {activeResume.projects.map((proj, idx) => (
                                                            <div
                                                                key={idx}
                                                                className={`p-4 rounded-xl border transition-colors space-y-2 print:border-0 print:p-0 ${
                                                                    themeConfig.format === 'minimal' || themeConfig.format === 'classic'
                                                                        ? 'border-transparent bg-transparent px-0 py-1.5'
                                                                        : themeConfig.format === 'modern'
                                                                            ? `border-l-4 rounded-l-none ${cardBg}`
                                                                            : cardBg
                                                                }`}
                                                                style={themeConfig.format === 'modern' ? { borderLeftColor: themeConfig.accentColor } : undefined}
                                                            >
                                                                <div className="flex items-center justify-between gap-3">
                                                                    <h4 className="text-base font-bold font-outfit print:text-black">
                                                                        {proj.name}
                                                                    </h4>
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        {proj.repo && (
                                                                            <a
                                                                                href={proj.repo}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-medium transition-all shadow-sm print:hidden"
                                                                                style={{
                                                                                    borderColor: `${effectiveAccent}40`,
                                                                                    color: effectiveAccent,
                                                                                    backgroundColor: `${effectiveAccent}12`,
                                                                                }}
                                                                            >
                                                                                <span>{themeConfig.repoLabel || 'Repository'}</span>
                                                                                <ExternalLink size={12} />
                                                                            </a>
                                                                        )}
                                                                        {(proj.links || []).map((lnk, lIdx) => (
                                                                            <a
                                                                                key={lIdx}
                                                                                href={lnk.url}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-medium transition-all shadow-sm print:hidden"
                                                                                style={{
                                                                                    borderColor: `${effectiveAccent}40`,
                                                                                    color: effectiveAccent,
                                                                                    backgroundColor: `${effectiveAccent}12`,
                                                                                }}
                                                                            >
                                                                                <span>{lnk.label}</span>
                                                                                <ExternalLink size={12} />
                                                                            </a>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <ul className={`space-y-1 ${sizeClass} ${mutedText} list-disc list-inside print:text-black`}>
                                                                    {proj.highlights.map((ph, pIdx) => (
                                                                        <li key={pIdx} className="leading-relaxed">
                                                                            {renderFormattedText(ph)}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );

                                        case 'education':
                                            return (
                                                <div key="education" className={`p-4 rounded-xl border space-y-1.5 print:border-0 print:p-0 ${cardBg}`}>
                                                    <h4
                                                        className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2"
                                                        style={{ color: themeConfig.accentColor }}
                                                    >
                                                        {themeConfig.showIcons && <GraduationCap size={15} />}
                                                        <span>{getSectionTitle('education')}</span>
                                                    </h4>
                                                    <div className={`${sizeClass} space-y-1 ${mutedText} print:text-black`}>
                                                        {profileInfo.education.map((edu, eIdx) => (
                                                            <p key={eIdx}>
                                                                <span className="font-semibold">{edu.degree}</span>
                                                                {edu.institution ? ` — ${edu.institution}` : ''}
                                                                {edu.period ? ` (${edu.period})` : ''}
                                                                {edu.details ? ` (${edu.details})` : ''}
                                                            </p>
                                                        ))}
                                                    </div>
                                                </div>
                                            );

                                        case 'languages':
                                            return (
                                                <div key="languages" className={`p-4 rounded-xl border space-y-1.5 print:border-0 print:p-0 ${cardBg}`}>
                                                    <h4
                                                        className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2"
                                                        style={{ color: themeConfig.accentColor }}
                                                    >
                                                        {themeConfig.showIcons && <Globe2 size={15} />}
                                                        <span>{getSectionTitle('languages')}</span>
                                                    </h4>
                                                    <p className={`${sizeClass} ${mutedText} print:text-black`}>
                                                        {profileInfo.languages.join(', ')}
                                                    </p>
                                                </div>
                                            );
                                    }
                                };

                                return (
                                    <div
                                        className={`max-w-4xl mx-auto border rounded-2xl shadow-xl print:border-0 print:shadow-none print:p-0 print:text-black print:bg-white ${paperBg} ${fontClass} ${spacingClass}`}
                                        style={
                                            themeConfig.format === 'executive'
                                                ? { borderTopWidth: '6px', borderTopColor: themeConfig.accentColor }
                                                : undefined
                                        }
                                    >
                                        {/* Resume Header */}
                                        <div
                                            className={`pb-5 border-b space-y-2 print:border-black ${
                                                themeConfig.headerAlign === 'left' ? 'text-left' : 'text-center'
                                            } ${themeConfig.format === 'creative' ? 'p-6 rounded-xl text-white border-b-0' : ''}`}
                                            style={
                                                themeConfig.format === 'creative'
                                                    ? { backgroundColor: themeConfig.accentColor }
                                                    : { borderColor: `${themeConfig.accentColor}40` }
                                            }
                                        >
                                            <h1 className="text-3xl md:text-4xl font-extrabold font-outfit tracking-wide print:text-black">
                                                {profileInfo.name}
                                            </h1>
                                            <p
                                                className={`font-mono text-xs md:text-sm font-semibold tracking-wider uppercase ${
                                                    themeConfig.format === 'creative' ? 'text-white/90' : ''
                                                }`}
                                                style={themeConfig.format === 'creative' ? undefined : { color: themeConfig.accentColor }}
                                            >
                                                {activeResume.title.toUpperCase()}
                                            </p>
                                            <div
                                                className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono pt-1 print:text-black ${
                                                    themeConfig.format === 'creative' ? 'text-white/85' : mutedText
                                                } ${
                                                    themeConfig.headerAlign === 'left' ? 'justify-start' : 'justify-center'
                                                }`}
                                            >
                                                <a href={`mailto:${profileInfo.email}`} className="hover:underline">
                                                    {profileInfo.email}
                                                </a>
                                                <span>•</span>
                                                <span>{profileInfo.phone}</span>
                                                {profileInfo.links.map((lnk, lIdx) => (
                                                    <React.Fragment key={lIdx}>
                                                        <span>•</span>
                                                        <a href={lnk.url} target="_blank" rel="noreferrer" className="hover:underline">
                                                            {lnk.label}
                                                        </a>
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Dynamic Ordered Sections (Single Column vs Two-Column Sidebar) */}
                                        {themeConfig.format === 'two-column' ? (
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                <div
                                                    className="md:col-span-1 space-y-5 p-4 rounded-xl border"
                                                    style={{
                                                        backgroundColor: `${themeConfig.accentColor}0d`,
                                                        borderColor: `${themeConfig.accentColor}25`,
                                                    }}
                                                >
                                                    {themeConfig.sectionOrder
                                                        .filter((id) => id === 'skills' || id === 'education' || id === 'languages')
                                                        .map((secId) => renderSection(secId))}
                                                </div>
                                                <div className="md:col-span-2 space-y-6">
                                                    {themeConfig.sectionOrder
                                                        .filter((id) => id !== 'skills' && id !== 'education' && id !== 'languages')
                                                        .map((secId) => renderSection(secId))}
                                                </div>
                                            </div>
                                        ) : (
                                            themeConfig.sectionOrder.map((secId) => renderSection(secId))
                                        )}

                                        {/* Custom Sections */}
                                        {(activeResume.customSections || []).map((sec) => (
                                            <div key={sec.id} className="space-y-2">
                                                <h3
                                                    className="text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 pb-1 border-b"
                                                    style={{ color: themeConfig.accentColor, borderColor: `${themeConfig.accentColor}33` }}
                                                >
                                                    <span>{sec.title}</span>
                                                </h3>
                                                <ul className={`space-y-1 ${sizeClass} ${mutedText} list-disc list-inside print:text-black`}>
                                                    {sec.items.map((item, iIdx) => (
                                                        <li key={iIdx} className="leading-relaxed">
                                                            {renderFormattedText(item)}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ResumePreview;
