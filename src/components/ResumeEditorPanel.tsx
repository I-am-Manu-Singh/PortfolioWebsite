import React, { useState, useRef } from 'react';
import {
    Palette, Edit3, Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff,
    RotateCcw, Upload, ChevronDown, ChevronRight, Sparkles, Type,
    Layout, AlignLeft, AlignCenter, Bold, Code, Target, Check
} from 'lucide-react';
import type { ResumeData } from '../data/resumesData';
import {
    type ResumeThemeConfig,
    type ResumeProfileInfo,
    type ResumeSectionId,
    ACCENT_COLOR_PRESETS,
    FORMAT_PRESETS,
    SECTION_LABELS,
} from '../types/resumeTheme';

interface ResumeEditorPanelProps {
    activeTab: 'content' | 'theme' | 'json' | 'jd';
    onTabChange: (tab: 'content' | 'theme' | 'json' | 'jd') => void;
    resume: ResumeData;
    onUpdateResume: (updated: ResumeData) => void;
    profile: ResumeProfileInfo;
    onUpdateProfile: (updated: ResumeProfileInfo) => void;
    themeConfig: ResumeThemeConfig;
    onUpdateTheme: (updated: ResumeThemeConfig) => void;
    onResetResume: () => void;
    onResetTheme: () => void;
    onImportJson: (data: ResumeData) => void;
}

const ResumeEditorPanel: React.FC<ResumeEditorPanelProps> = ({
    activeTab,
    onTabChange,
    resume,
    onUpdateResume,
    profile,
    onUpdateProfile,
    themeConfig,
    onUpdateTheme,
    onResetResume,
    onResetTheme,
    onImportJson,
}) => {
    const [openSection, setOpenSection] = useState<string>('summary');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [jsonDraft, setJsonDraft] = useState<string>(() => JSON.stringify(resume, null, 2));
    const [jsonError, setJsonError] = useState<string>('');
    const [jdText, setJdText] = useState<string>('');

    React.useEffect(() => {
        if (activeTab === 'json') {
            setJsonDraft(JSON.stringify(resume, null, 2));
            setJsonError('');
        }
    }, [activeTab, resume]);

    const toggleAccordion = (id: string) => {
        setOpenSection(prev => (prev === id ? '' : id));
    };

    const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const parsed = JSON.parse(ev.target?.result as string);
                if (parsed && parsed.title && Array.isArray(parsed.skills) && Array.isArray(parsed.experiences)) {
                    onImportJson({
                        id: parsed.id || resume.id,
                        title: parsed.title,
                        summary: parsed.summary || '',
                        skills: parsed.skills,
                        experiences: parsed.experiences,
                        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
                    });
                }
            } catch {
                // Ignore invalid JSON
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    // Array reorder helper
    const moveItem = <T,>(arr: T[], index: number, direction: -1 | 1): T[] => {
        const target = index + direction;
        if (target < 0 || target >= arr.length) return arr;
        const copy = [...arr];
        [copy[index], copy[target]] = [copy[target], copy[index]];
        return copy;
    };

    const toggleSectionVisibility = (id: ResumeSectionId) => {
        const isHidden = themeConfig.hiddenSections.includes(id);
        onUpdateTheme({
            ...themeConfig,
            hiddenSections: isHidden
                ? themeConfig.hiddenSections.filter(s => s !== id)
                : [...themeConfig.hiddenSections, id],
        });
    };

    const moveSectionOrder = (index: number, direction: -1 | 1) => {
        onUpdateTheme({
            ...themeConfig,
            sectionOrder: moveItem(themeConfig.sectionOrder, index, direction),
        });
    };

    return (
        <div className="flex flex-col h-full bg-dark-card border-r border-white/10 w-full md:w-[380px] lg:w-[410px] shrink-0 overflow-hidden">
            {/* Top Mode Tabs */}
            <div className="grid grid-cols-4 border-b border-dark bg-dark/60 p-1.5 gap-1 shrink-0">
                <button
                    onClick={() => onTabChange('content')}
                    className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                        activeTab === 'content'
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-text-muted hover:text-text hover:bg-dark-card'
                    }`}
                >
                    <Edit3 size={13} />
                    <span>Edit</span>
                </button>
                <button
                    onClick={() => onTabChange('theme')}
                    className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                        activeTab === 'theme'
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-text-muted hover:text-text hover:bg-dark-card'
                    }`}
                >
                    <Palette size={13} />
                    <span>Style</span>
                </button>
                <button
                    onClick={() => onTabChange('json')}
                    className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                        activeTab === 'json'
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-text-muted hover:text-text hover:bg-dark-card'
                    }`}
                >
                    <Code size={13} />
                    <span>JSON</span>
                </button>
                <button
                    onClick={() => onTabChange('jd')}
                    className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                        activeTab === 'jd'
                            ? 'bg-primary text-white shadow-sm'
                            : 'text-text-muted hover:text-text hover:bg-dark-card'
                    }`}
                >
                    <Target size={13} />
                    <span>JD Tailor</span>
                </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                {activeTab === 'content' ? (
                    <>
                        {/* Tip */}
                        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-[11px] font-mono text-text-muted">
                            <span className="flex items-center gap-1.5">
                                <Bold size={12} className="text-primary" />
                                Wrap text in <code className="text-primary font-bold">**bold**</code> for emphasis
                            </span>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-1 text-primary hover:underline cursor-pointer"
                                title="Import Resume JSON"
                            >
                                <Upload size={11} />
                                <span>Import</span>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json"
                                onChange={handleFileImport}
                                className="hidden"
                            />
                        </div>

                        {/* 1. Track & Summary */}
                        <div className="border border-dark rounded-xl overflow-hidden bg-dark/40">
                            <button
                                onClick={() => toggleAccordion('summary')}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-mono font-bold text-text hover:bg-dark/60 cursor-pointer"
                            >
                                <span>Track Title & Summary</span>
                                {openSection === 'summary' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            {openSection === 'summary' && (
                                <div className="p-3 pt-1 space-y-2.5 border-t border-dark">
                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                                            Role / Track Title
                                        </label>
                                        <input
                                            type="text"
                                            value={resume.title}
                                            onChange={(e) => onUpdateResume({ ...resume, title: e.target.value })}
                                            className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-text-muted mb-1">
                                            Professional Summary
                                        </label>
                                        <textarea
                                            rows={4}
                                            value={resume.summary}
                                            onChange={(e) => onUpdateResume({ ...resume, summary: e.target.value })}
                                            className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-dark border border-white/10 text-text focus:outline-none focus:border-primary resize-y"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2. Profile & Education */}
                        <div className="border border-dark rounded-xl overflow-hidden bg-dark/40">
                            <button
                                onClick={() => toggleAccordion('profile')}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-mono font-bold text-text hover:bg-dark/60 cursor-pointer"
                            >
                                <span>Header, Education & Languages</span>
                                {openSection === 'profile' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            {openSection === 'profile' && (
                                <div className="p-3 pt-1 space-y-2 border-t border-dark">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-[10px] font-mono uppercase text-text-muted mb-0.5">Full Name</label>
                                            <input
                                                type="text"
                                                value={profile.name}
                                                onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
                                                className="w-full px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-mono uppercase text-text-muted mb-0.5">Phone</label>
                                            <input
                                                type="text"
                                                value={profile.phone}
                                                onChange={(e) => onUpdateProfile({ ...profile, phone: e.target.value })}
                                                className="w-full px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-text-muted mb-0.5">Email</label>
                                        <input
                                            type="email"
                                            value={profile.email}
                                            onChange={(e) => onUpdateProfile({ ...profile, email: e.target.value })}
                                            className="w-full px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                        />
                                    </div>
                                    <div className="space-y-1.5 pt-1">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-mono uppercase text-text-muted">Profile Links</label>
                                            <button
                                                onClick={() => onUpdateProfile({
                                                    ...profile,
                                                    links: [...profile.links, { label: 'Website', url: 'https://' }]
                                                })}
                                                className="text-[10px] font-mono text-primary hover:underline flex items-center gap-0.5 cursor-pointer"
                                            >
                                                <Plus size={10} /> Add Link
                                            </button>
                                        </div>
                                        {profile.links.map((lnk, lIdx) => (
                                            <div key={lIdx} className="flex items-center gap-1">
                                                <input
                                                    type="text"
                                                    value={lnk.label}
                                                    placeholder="Label"
                                                    onChange={(e) => {
                                                        const next = [...profile.links];
                                                        next[lIdx] = { ...lnk, label: e.target.value };
                                                        onUpdateProfile({ ...profile, links: next });
                                                    }}
                                                    className="w-24 px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <input
                                                    type="text"
                                                    value={lnk.url}
                                                    placeholder="URL"
                                                    onChange={(e) => {
                                                        const next = [...profile.links];
                                                        next[lIdx] = { ...lnk, url: e.target.value };
                                                        onUpdateProfile({ ...profile, links: next });
                                                    }}
                                                    className="flex-1 px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <button
                                                    onClick={() => onUpdateProfile({
                                                        ...profile,
                                                        links: profile.links.filter((_, i) => i !== lIdx)
                                                    })}
                                                    className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                >
                                                    <Trash2 size={11} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-1.5 pt-1">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[10px] font-mono uppercase text-text-muted">Education</label>
                                            <button
                                                onClick={() => onUpdateProfile({
                                                    ...profile,
                                                    education: [...profile.education, { degree: 'Degree', institution: 'University', period: '', details: '' }]
                                                })}
                                                className="text-[10px] font-mono text-primary hover:underline flex items-center gap-0.5 cursor-pointer"
                                            >
                                                <Plus size={10} /> Add Education
                                            </button>
                                        </div>
                                        {profile.education.map((edu, eIdx) => (
                                            <div key={eIdx} className="p-2 rounded bg-dark-card border border-white/10 space-y-1.5">
                                                <div className="flex items-center gap-1">
                                                    <input
                                                        type="text"
                                                        value={edu.degree}
                                                        placeholder="Degree"
                                                        onChange={(e) => {
                                                            const next = [...profile.education];
                                                            next[eIdx] = { ...edu, degree: e.target.value };
                                                            onUpdateProfile({ ...profile, education: next });
                                                        }}
                                                        className="flex-1 px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={edu.period}
                                                        placeholder="Period"
                                                        onChange={(e) => {
                                                            const next = [...profile.education];
                                                            next[eIdx] = { ...edu, period: e.target.value };
                                                            onUpdateProfile({ ...profile, education: next });
                                                        }}
                                                        className="w-24 px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                                    />
                                                    <button
                                                        onClick={() => onUpdateProfile({
                                                            ...profile,
                                                            education: profile.education.filter((_, i) => i !== eIdx)
                                                        })}
                                                        className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                    >
                                                        <Trash2 size={11} />
                                                    </button>
                                                </div>
                                                <div className="grid grid-cols-2 gap-1">
                                                    <input
                                                        type="text"
                                                        value={edu.institution}
                                                        placeholder="Institution"
                                                        onChange={(e) => {
                                                            const next = [...profile.education];
                                                            next[eIdx] = { ...edu, institution: e.target.value };
                                                            onUpdateProfile({ ...profile, education: next });
                                                        }}
                                                        className="px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={edu.details}
                                                        placeholder="CGPA / Details"
                                                        onChange={(e) => {
                                                            const next = [...profile.education];
                                                            next[eIdx] = { ...edu, details: e.target.value };
                                                            onUpdateProfile({ ...profile, education: next });
                                                        }}
                                                        className="px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-mono uppercase text-text-muted mb-0.5">
                                            Languages (comma-separated)
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.languages.join(', ')}
                                            onChange={(e) => onUpdateProfile({
                                                ...profile,
                                                languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                                            })}
                                            className="w-full px-2 py-1 text-xs rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3. Skills Matrix */}
                        <div className="border border-dark rounded-xl overflow-hidden bg-dark/40">
                            <button
                                onClick={() => toggleAccordion('skills')}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-mono font-bold text-text hover:bg-dark/60 cursor-pointer"
                            >
                                <span>Technical Skills ({resume.skills.length})</span>
                                {openSection === 'skills' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            {openSection === 'skills' && (
                                <div className="p-3 pt-1 space-y-2.5 border-t border-dark">
                                    {resume.skills.map((skill, idx) => (
                                        <div key={idx} className="p-2.5 rounded-lg bg-dark border border-white/10 space-y-1.5">
                                            <div className="flex items-center gap-1.5">
                                                <input
                                                    type="text"
                                                    value={skill.category}
                                                    placeholder="Category"
                                                    onChange={(e) => {
                                                        const next = [...resume.skills];
                                                        next[idx] = { ...skill, category: e.target.value };
                                                        onUpdateResume({ ...resume, skills: next });
                                                    }}
                                                    className="flex-1 px-2 py-1 text-xs font-semibold rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <button
                                                    onClick={() => onUpdateResume({ ...resume, skills: moveItem(resume.skills, idx, -1) })}
                                                    disabled={idx === 0}
                                                    className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                    title="Move Up"
                                                >
                                                    <ArrowUp size={12} />
                                                </button>
                                                <button
                                                    onClick={() => onUpdateResume({ ...resume, skills: moveItem(resume.skills, idx, 1) })}
                                                    disabled={idx === resume.skills.length - 1}
                                                    className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                    title="Move Down"
                                                >
                                                    <ArrowDown size={12} />
                                                </button>
                                                <button
                                                    onClick={() => onUpdateResume({
                                                        ...resume,
                                                        skills: resume.skills.filter((_, i) => i !== idx)
                                                    })}
                                                    className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                    title="Delete Category"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                            <textarea
                                                rows={2}
                                                value={skill.items}
                                                placeholder="Comma-separated skills..."
                                                onChange={(e) => {
                                                    const next = [...resume.skills];
                                                    next[idx] = { ...skill, items: e.target.value };
                                                    onUpdateResume({ ...resume, skills: next });
                                                }}
                                                className="w-full px-2 py-1 text-xs rounded bg-dark-card border border-white/10 text-text-muted focus:text-text focus:outline-none focus:border-primary resize-y"
                                            />
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => onUpdateResume({
                                            ...resume,
                                            skills: [...resume.skills, { category: 'New Category', items: 'Skill 1, Skill 2' }]
                                        })}
                                        className="w-full py-1.5 rounded-lg border border-dashed border-primary/40 text-primary text-xs font-mono flex items-center justify-center gap-1 hover:bg-primary/10 cursor-pointer"
                                    >
                                        <Plus size={13} />
                                        <span>Add Skill Category</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 4. Experience */}
                        <div className="border border-dark rounded-xl overflow-hidden bg-dark/40">
                            <button
                                onClick={() => toggleAccordion('experiences')}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-mono font-bold text-text hover:bg-dark/60 cursor-pointer"
                            >
                                <span>Experience ({resume.experiences.length})</span>
                                {openSection === 'experiences' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            {openSection === 'experiences' && (
                                <div className="p-3 pt-1 space-y-3 border-t border-dark">
                                    {resume.experiences.map((exp, idx) => (
                                        <div key={idx} className="p-2.5 rounded-lg bg-dark border border-white/10 space-y-2">
                                            <div className="flex items-center justify-between gap-1">
                                                <span className="text-[10px] font-mono text-primary font-bold uppercase">
                                                    #{idx + 1} {exp.company || 'Experience'}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => onUpdateResume({ ...resume, experiences: moveItem(resume.experiences, idx, -1) })}
                                                        disabled={idx === 0}
                                                        className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                    >
                                                        <ArrowUp size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => onUpdateResume({ ...resume, experiences: moveItem(resume.experiences, idx, 1) })}
                                                        disabled={idx === resume.experiences.length - 1}
                                                        className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                    >
                                                        <ArrowDown size={12} />
                                                    </button>
                                                    <button
                                                        onClick={() => onUpdateResume({
                                                            ...resume,
                                                            experiences: resume.experiences.filter((_, i) => i !== idx)
                                                        })}
                                                        className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-1.5">
                                                <input
                                                    type="text"
                                                    value={exp.role}
                                                    placeholder="Role"
                                                    onChange={(e) => {
                                                        const next = [...resume.experiences];
                                                        next[idx] = { ...exp, role: e.target.value };
                                                        onUpdateResume({ ...resume, experiences: next });
                                                    }}
                                                    className="px-2 py-1 text-xs rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <input
                                                    type="text"
                                                    value={exp.company}
                                                    placeholder="Company"
                                                    onChange={(e) => {
                                                        const next = [...resume.experiences];
                                                        next[idx] = { ...exp, company: e.target.value };
                                                        onUpdateResume({ ...resume, experiences: next });
                                                    }}
                                                    className="px-2 py-1 text-xs rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                            </div>
                                            <input
                                                type="text"
                                                value={exp.period}
                                                placeholder="Period (e.g., Jan 2025 – Present)"
                                                onChange={(e) => {
                                                    const next = [...resume.experiences];
                                                    next[idx] = { ...exp, period: e.target.value };
                                                    onUpdateResume({ ...resume, experiences: next });
                                                }}
                                                className="w-full px-2 py-1 text-xs rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                            />
                                            <div className="grid grid-cols-2 gap-1.5">
                                                <input
                                                    type="text"
                                                    value={exp.playStore || ''}
                                                    placeholder="Play Store URL (optional)"
                                                    onChange={(e) => {
                                                        const next = [...resume.experiences];
                                                        next[idx] = { ...exp, playStore: e.target.value || null };
                                                        onUpdateResume({ ...resume, experiences: next });
                                                    }}
                                                    className="px-2 py-1 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <input
                                                    type="text"
                                                    value={exp.appStore || ''}
                                                    placeholder="App Store URL (optional)"
                                                    onChange={(e) => {
                                                        const next = [...resume.experiences];
                                                        next[idx] = { ...exp, appStore: e.target.value || null };
                                                        onUpdateResume({ ...resume, experiences: next });
                                                    }}
                                                    className="px-2 py-1 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                            </div>
                                            {/* Custom Links */}
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-mono text-text-muted">Custom Links</span>
                                                    <button
                                                        onClick={() => {
                                                            const next = [...resume.experiences];
                                                            next[idx] = {
                                                                ...exp,
                                                                links: [...(exp.links || []), { label: 'Demo', url: 'https://' }]
                                                            };
                                                            onUpdateResume({ ...resume, experiences: next });
                                                        }}
                                                        className="text-[10px] font-mono text-primary hover:underline flex items-center gap-0.5 cursor-pointer"
                                                    >
                                                        <Plus size={10} /> Add Link
                                                    </button>
                                                </div>
                                                {(exp.links || []).map((lnk, lIdx) => (
                                                    <div key={lIdx} className="flex items-center gap-1">
                                                        <input
                                                            type="text"
                                                            value={lnk.label}
                                                            placeholder="Label"
                                                            onChange={(e) => {
                                                                const next = [...resume.experiences];
                                                                const nextLinks = [...(exp.links || [])];
                                                                nextLinks[lIdx] = { ...lnk, label: e.target.value };
                                                                next[idx] = { ...exp, links: nextLinks };
                                                                onUpdateResume({ ...resume, experiences: next });
                                                            }}
                                                            className="w-20 px-1.5 py-0.5 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={lnk.url}
                                                            placeholder="URL"
                                                            onChange={(e) => {
                                                                const next = [...resume.experiences];
                                                                const nextLinks = [...(exp.links || [])];
                                                                nextLinks[lIdx] = { ...lnk, url: e.target.value };
                                                                next[idx] = { ...exp, links: nextLinks };
                                                                onUpdateResume({ ...resume, experiences: next });
                                                            }}
                                                            className="flex-1 px-1.5 py-0.5 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const next = [...resume.experiences];
                                                                next[idx] = {
                                                                    ...exp,
                                                                    links: (exp.links || []).filter((_, i) => i !== lIdx)
                                                                };
                                                                onUpdateResume({ ...resume, experiences: next });
                                                            }}
                                                            className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 size={10} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="space-y-1.5">
                                                <div className="text-[10px] font-mono text-text-muted">Highlights</div>
                                                {exp.highlights.map((hl, hIdx) => (
                                                    <div key={hIdx} className="flex items-start gap-1">
                                                        <textarea
                                                            rows={2}
                                                            value={hl}
                                                            onChange={(e) => {
                                                                const next = [...resume.experiences];
                                                                const nextHl = [...exp.highlights];
                                                                nextHl[hIdx] = e.target.value;
                                                                next[idx] = { ...exp, highlights: nextHl };
                                                                onUpdateResume({ ...resume, experiences: next });
                                                            }}
                                                            className="flex-1 px-2 py-1 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary resize-y"
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const next = [...resume.experiences];
                                                                next[idx] = {
                                                                    ...exp,
                                                                    highlights: exp.highlights.filter((_, i) => i !== hIdx)
                                                                };
                                                                onUpdateResume({ ...resume, experiences: next });
                                                            }}
                                                            className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 size={11} />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button
                                                    onClick={() => {
                                                        const next = [...resume.experiences];
                                                        next[idx] = { ...exp, highlights: [...exp.highlights, 'New achievement highlight...'] };
                                                        onUpdateResume({ ...resume, experiences: next });
                                                    }}
                                                    className="text-[11px] font-mono text-primary hover:underline flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Plus size={11} /> Add Bullet
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => onUpdateResume({
                                            ...resume,
                                            experiences: [
                                                ...resume.experiences,
                                                { role: 'Software Engineer', company: 'Company Name', period: '2026 – Present', highlights: ['Delivered key feature...'] }
                                            ]
                                        })}
                                        className="w-full py-1.5 rounded-lg border border-dashed border-primary/40 text-primary text-xs font-mono flex items-center justify-center gap-1 hover:bg-primary/10 cursor-pointer"
                                    >
                                        <Plus size={13} />
                                        <span>Add Experience</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 5. Projects */}
                        <div className="border border-dark rounded-xl overflow-hidden bg-dark/40">
                            <button
                                onClick={() => toggleAccordion('projects')}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-mono font-bold text-text hover:bg-dark/60 cursor-pointer"
                            >
                                <span>Projects ({resume.projects.length})</span>
                                {openSection === 'projects' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            {openSection === 'projects' && (
                                <div className="p-3 pt-1 space-y-3 border-t border-dark">
                                    {resume.projects.map((proj, idx) => (
                                        <div key={idx} className="p-2.5 rounded-lg bg-dark border border-white/10 space-y-2">
                                            <div className="flex items-center justify-between gap-1">
                                                <input
                                                    type="text"
                                                    value={proj.name}
                                                    placeholder="Project Name"
                                                    onChange={(e) => {
                                                        const next = [...resume.projects];
                                                        next[idx] = { ...proj, name: e.target.value };
                                                        onUpdateResume({ ...resume, projects: next });
                                                    }}
                                                    className="flex-1 px-2 py-1 text-xs font-semibold rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <button
                                                    onClick={() => onUpdateResume({ ...resume, projects: moveItem(resume.projects, idx, -1) })}
                                                    disabled={idx === 0}
                                                    className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                >
                                                    <ArrowUp size={12} />
                                                </button>
                                                <button
                                                    onClick={() => onUpdateResume({ ...resume, projects: moveItem(resume.projects, idx, 1) })}
                                                    disabled={idx === resume.projects.length - 1}
                                                    className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                >
                                                    <ArrowDown size={12} />
                                                </button>
                                                <button
                                                    onClick={() => onUpdateResume({
                                                        ...resume,
                                                        projects: resume.projects.filter((_, i) => i !== idx)
                                                    })}
                                                    className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                            <input
                                                type="text"
                                                value={proj.repo || ''}
                                                placeholder="GitHub / Live URL (optional)"
                                                onChange={(e) => {
                                                    const next = [...resume.projects];
                                                    next[idx] = { ...proj, repo: e.target.value };
                                                    onUpdateResume({ ...resume, projects: next });
                                                }}
                                                className="w-full px-2 py-1 text-xs rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                            />
                                            {/* Custom Links */}
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-mono text-text-muted">Custom Links (Play Store, Demo, etc.)</span>
                                                    <button
                                                        onClick={() => {
                                                            const next = [...resume.projects];
                                                            next[idx] = {
                                                                ...proj,
                                                                links: [...(proj.links || []), { label: 'Play Store', url: 'https://' }]
                                                            };
                                                            onUpdateResume({ ...resume, projects: next });
                                                        }}
                                                        className="text-[10px] font-mono text-primary hover:underline flex items-center gap-0.5 cursor-pointer"
                                                    >
                                                        <Plus size={10} /> Add Link
                                                    </button>
                                                </div>
                                                {(proj.links || []).map((lnk, lIdx) => (
                                                    <div key={lIdx} className="flex items-center gap-1">
                                                        <input
                                                            type="text"
                                                            value={lnk.label}
                                                            placeholder="Label"
                                                            onChange={(e) => {
                                                                const next = [...resume.projects];
                                                                const nextLinks = [...(proj.links || [])];
                                                                nextLinks[lIdx] = { ...lnk, label: e.target.value };
                                                                next[idx] = { ...proj, links: nextLinks };
                                                                onUpdateResume({ ...resume, projects: next });
                                                            }}
                                                            className="w-20 px-1.5 py-0.5 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={lnk.url}
                                                            placeholder="URL"
                                                            onChange={(e) => {
                                                                const next = [...resume.projects];
                                                                const nextLinks = [...(proj.links || [])];
                                                                nextLinks[lIdx] = { ...lnk, url: e.target.value };
                                                                next[idx] = { ...proj, links: nextLinks };
                                                                onUpdateResume({ ...resume, projects: next });
                                                            }}
                                                            className="flex-1 px-1.5 py-0.5 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const next = [...resume.projects];
                                                                next[idx] = {
                                                                    ...proj,
                                                                    links: (proj.links || []).filter((_, i) => i !== lIdx)
                                                                };
                                                                onUpdateResume({ ...resume, projects: next });
                                                            }}
                                                            className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 size={10} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="space-y-1.5">
                                                {proj.highlights.map((hl, hIdx) => (
                                                    <div key={hIdx} className="flex items-start gap-1">
                                                        <textarea
                                                            rows={2}
                                                            value={hl}
                                                            onChange={(e) => {
                                                                const next = [...resume.projects];
                                                                const nextHl = [...proj.highlights];
                                                                nextHl[hIdx] = e.target.value;
                                                                next[idx] = { ...proj, highlights: nextHl };
                                                                onUpdateResume({ ...resume, projects: next });
                                                            }}
                                                            className="flex-1 px-2 py-1 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary resize-y"
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const next = [...resume.projects];
                                                                next[idx] = {
                                                                    ...proj,
                                                                    highlights: proj.highlights.filter((_, i) => i !== hIdx)
                                                                };
                                                                onUpdateResume({ ...resume, projects: next });
                                                            }}
                                                            className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 size={11} />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button
                                                    onClick={() => {
                                                        const next = [...resume.projects];
                                                        next[idx] = { ...proj, highlights: [...proj.highlights, 'Built with...'] };
                                                        onUpdateResume({ ...resume, projects: next });
                                                    }}
                                                    className="text-[11px] font-mono text-primary hover:underline flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Plus size={11} /> Add Bullet
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => onUpdateResume({
                                            ...resume,
                                            projects: [
                                                ...resume.projects,
                                                { name: 'New Project', repo: '', highlights: ['Architected and shipped...'] }
                                            ]
                                        })}
                                        className="w-full py-1.5 rounded-lg border border-dashed border-primary/40 text-primary text-xs font-mono flex items-center justify-center gap-1 hover:bg-primary/10 cursor-pointer"
                                    >
                                        <Plus size={13} />
                                        <span>Add Project</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* 6. Custom Sections */}
                        <div className="border border-dark rounded-xl overflow-hidden bg-dark/40">
                            <button
                                onClick={() => toggleAccordion('custom')}
                                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-mono font-bold text-text hover:bg-dark/60 cursor-pointer"
                            >
                                <span>Custom Sections ({(resume.customSections || []).length})</span>
                                {openSection === 'custom' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            {openSection === 'custom' && (
                                <div className="p-3 pt-1 space-y-3 border-t border-dark">
                                    {(resume.customSections || []).map((sec, sIdx) => (
                                        <div key={sec.id} className="p-2.5 rounded-lg bg-dark border border-white/10 space-y-2">
                                            <div className="flex items-center gap-1">
                                                <input
                                                    type="text"
                                                    value={sec.title}
                                                    placeholder="Section Title (e.g., Certifications)"
                                                    onChange={(e) => {
                                                        const next = [...(resume.customSections || [])];
                                                        next[sIdx] = { ...sec, title: e.target.value };
                                                        onUpdateResume({ ...resume, customSections: next });
                                                    }}
                                                    className="flex-1 px-2 py-1 text-xs font-semibold rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                />
                                                <button
                                                    onClick={() => onUpdateResume({
                                                        ...resume,
                                                        customSections: (resume.customSections || []).filter((_, i) => i !== sIdx)
                                                    })}
                                                    className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                            <div className="space-y-1.5">
                                                {sec.items.map((item, iIdx) => (
                                                    <div key={iIdx} className="flex items-start gap-1">
                                                        <input
                                                            type="text"
                                                            value={item}
                                                            onChange={(e) => {
                                                                const next = [...(resume.customSections || [])];
                                                                const nextItems = [...sec.items];
                                                                nextItems[iIdx] = e.target.value;
                                                                next[sIdx] = { ...sec, items: nextItems };
                                                                onUpdateResume({ ...resume, customSections: next });
                                                            }}
                                                            className="flex-1 px-2 py-1 text-[11px] rounded bg-dark-card border border-white/10 text-text focus:outline-none focus:border-primary"
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                const next = [...(resume.customSections || [])];
                                                                next[sIdx] = {
                                                                    ...sec,
                                                                    items: sec.items.filter((_, i) => i !== iIdx)
                                                                };
                                                                onUpdateResume({ ...resume, customSections: next });
                                                            }}
                                                            className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                                                        >
                                                            <Trash2 size={11} />
                                                        </button>
                                                    </div>
                                                ))}
                                                <button
                                                    onClick={() => {
                                                        const next = [...(resume.customSections || [])];
                                                        next[sIdx] = { ...sec, items: [...sec.items, 'New item...'] };
                                                        onUpdateResume({ ...resume, customSections: next });
                                                    }}
                                                    className="text-[11px] font-mono text-primary hover:underline flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Plus size={11} /> Add Item
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => onUpdateResume({
                                            ...resume,
                                            customSections: [
                                                ...(resume.customSections || []),
                                                { id: `custom_${Date.now()}`, title: 'Certifications & Awards', items: ['AWS Certified Developer'] }
                                            ]
                                        })}
                                        className="w-full py-1.5 rounded-lg border border-dashed border-primary/40 text-primary text-xs font-mono flex items-center justify-center gap-1 hover:bg-primary/10 cursor-pointer"
                                    >
                                        <Plus size={13} />
                                        <span>Add Custom Section</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                ) : activeTab === 'theme' ? (
                    /* THEME & STYLER TAB */
                    <div className="space-y-4">
                        {/* Format Presets */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-text">
                                <Sparkles size={13} className="text-primary" />
                                <span>Resume Format</span>
                            </div>
                            <div className="grid grid-cols-1 gap-1.5">
                                {FORMAT_PRESETS.map((preset) => {
                                    const active = themeConfig.format === preset.id;
                                    return (
                                        <button
                                            key={preset.id}
                                            onClick={() => onUpdateTheme({ ...themeConfig, ...preset.defaults })}
                                            className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                                                active
                                                    ? 'border-primary bg-primary/10 shadow-sm'
                                                    : 'border-dark bg-dark/40 hover:bg-dark/70'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-mono font-bold text-text">{preset.label}</span>
                                                {active && (
                                                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-primary text-white">
                                                        Active
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-text-muted mt-0.5">{preset.description}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Accent Color */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-mono font-bold text-text">Accent Color</span>
                                <label className="flex items-center gap-1.5 text-[11px] font-mono text-text-muted cursor-pointer">
                                    <span>Custom</span>
                                    <input
                                        type="color"
                                        value={themeConfig.accentColor}
                                        onChange={(e) => onUpdateTheme({ ...themeConfig, accentColor: e.target.value })}
                                        className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                                    />
                                </label>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                {ACCENT_COLOR_PRESETS.map((swatch) => {
                                    const active = themeConfig.accentColor.toLowerCase() === swatch.value.toLowerCase();
                                    return (
                                        <button
                                            key={swatch.value}
                                            onClick={() => onUpdateTheme({ ...themeConfig, accentColor: swatch.value })}
                                            className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-[10px] font-mono cursor-pointer transition-all ${
                                                active ? 'border-white bg-dark' : 'border-dark bg-dark/40 hover:bg-dark'
                                            }`}
                                            title={swatch.name}
                                        >
                                            <span
                                                className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/20"
                                                style={{ backgroundColor: swatch.value }}
                                            />
                                            <span className="truncate text-text-muted">{swatch.name.split(' ')[0]}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Typography & Spacing */}
                        <div className="space-y-2.5 pt-1 border-t border-dark">
                            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-text">
                                <Type size={13} className="text-primary" />
                                <span>Typography & Density</span>
                            </div>

                            <div className="grid grid-cols-4 gap-1">
                                {(['sans', 'serif', 'mono', 'outfit'] as const).map((font) => (
                                    <button
                                        key={font}
                                        onClick={() => onUpdateTheme({ ...themeConfig, fontFamily: font })}
                                        className={`py-1.5 rounded-lg text-[11px] font-mono capitalize border cursor-pointer ${
                                            themeConfig.fontFamily === font
                                                ? 'bg-primary text-white border-primary font-semibold'
                                                : 'bg-dark/40 text-text-muted border-dark hover:text-text'
                                        }`}
                                    >
                                        {font}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-1">Font Size</div>
                                    <div className="flex rounded-lg bg-dark p-0.5 border border-dark">
                                        {(['sm', 'md', 'lg'] as const).map((sz) => (
                                            <button
                                                key={sz}
                                                onClick={() => onUpdateTheme({ ...themeConfig, fontSize: sz })}
                                                className={`flex-1 py-1 rounded text-[11px] font-mono uppercase cursor-pointer ${
                                                    themeConfig.fontSize === sz ? 'bg-primary text-white font-bold' : 'text-text-muted'
                                                }`}
                                            >
                                                {sz}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-1">Spacing</div>
                                    <div className="flex rounded-lg bg-dark p-0.5 border border-dark">
                                        {(['compact', 'normal', 'relaxed'] as const).map((sp) => (
                                            <button
                                                key={sp}
                                                onClick={() => onUpdateTheme({ ...themeConfig, spacing: sp })}
                                                className={`flex-1 py-1 rounded text-[10px] font-mono capitalize cursor-pointer ${
                                                    themeConfig.spacing === sp ? 'bg-primary text-white font-bold' : 'text-text-muted'
                                                }`}
                                            >
                                                {sp.slice(0, 4)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Layout & Paper */}
                        <div className="space-y-2.5 pt-1 border-t border-dark">
                            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-text">
                                <Layout size={13} className="text-primary" />
                                <span>Layout & Paper</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-1">Header Align</div>
                                    <div className="flex rounded-lg bg-dark p-0.5 border border-dark">
                                        <button
                                            onClick={() => onUpdateTheme({ ...themeConfig, headerAlign: 'center' })}
                                            className={`flex-1 py-1 rounded text-[11px] font-mono flex items-center justify-center gap-1 cursor-pointer ${
                                                themeConfig.headerAlign === 'center' ? 'bg-primary text-white' : 'text-text-muted'
                                            }`}
                                        >
                                            <AlignCenter size={12} /> Center
                                        </button>
                                        <button
                                            onClick={() => onUpdateTheme({ ...themeConfig, headerAlign: 'left' })}
                                            className={`flex-1 py-1 rounded text-[11px] font-mono flex items-center justify-center gap-1 cursor-pointer ${
                                                themeConfig.headerAlign === 'left' ? 'bg-primary text-white' : 'text-text-muted'
                                            }`}
                                        >
                                            <AlignLeft size={12} /> Left
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-1">Paper Mode</div>
                                    <div className="flex rounded-lg bg-dark p-0.5 border border-dark">
                                        {(['auto', 'light', 'dark'] as const).map((pm) => (
                                            <button
                                                key={pm}
                                                onClick={() => onUpdateTheme({ ...themeConfig, paperTheme: pm })}
                                                className={`flex-1 py-1 rounded text-[10px] font-mono capitalize cursor-pointer ${
                                                    themeConfig.paperTheme === pm ? 'bg-primary text-white font-bold' : 'text-text-muted'
                                                }`}
                                            >
                                                {pm}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="text-[10px] font-mono text-text-muted mb-1">Skills Display</div>
                                <div className="flex rounded-lg bg-dark p-0.5 border border-dark">
                                    {(['table', 'pills', 'inline'] as const).map((st) => (
                                        <button
                                            key={st}
                                            onClick={() => onUpdateTheme({ ...themeConfig, skillStyle: st })}
                                            className={`flex-1 py-1 rounded text-[11px] font-mono capitalize cursor-pointer ${
                                                themeConfig.skillStyle === st ? 'bg-primary text-white font-bold' : 'text-text-muted'
                                            }`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <label className="flex items-center justify-between p-2 rounded-lg bg-dark/40 border border-dark cursor-pointer">
                                <span className="text-xs font-mono text-text">Show Section Icons</span>
                                <input
                                    type="checkbox"
                                    checked={themeConfig.showIcons}
                                    onChange={(e) => onUpdateTheme({ ...themeConfig, showIcons: e.target.checked })}
                                    className="accent-primary w-4 h-4 cursor-pointer"
                                />
                            </label>

                            <div className="grid grid-cols-3 gap-1.5 pt-1">
                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-0.5">Repo Label</div>
                                    <input
                                        type="text"
                                        value={themeConfig.repoLabel ?? 'Repository'}
                                        onChange={(e) => onUpdateTheme({ ...themeConfig, repoLabel: e.target.value })}
                                        className="w-full px-2 py-1 text-[11px] rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-0.5">Play Store</div>
                                    <input
                                        type="text"
                                        value={themeConfig.playStoreLabel ?? 'Play Store'}
                                        onChange={(e) => onUpdateTheme({ ...themeConfig, playStoreLabel: e.target.value })}
                                        className="w-full px-2 py-1 text-[11px] rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <div className="text-[10px] font-mono text-text-muted mb-0.5">App Store</div>
                                    <input
                                        type="text"
                                        value={themeConfig.appStoreLabel ?? 'App Store'}
                                        onChange={(e) => onUpdateTheme({ ...themeConfig, appStoreLabel: e.target.value })}
                                        className="w-full px-2 py-1 text-[11px] rounded bg-dark border border-white/10 text-text focus:outline-none focus:border-primary"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section Order, Labels & Visibility */}
                        <div className="space-y-2 pt-1 border-t border-dark">
                            <div className="text-xs font-mono font-bold text-text">Sections (Label, Order & Visibility)</div>
                            <div className="space-y-1.5">
                                {themeConfig.sectionOrder.map((secId, idx) => {
                                    const isHidden = themeConfig.hiddenSections.includes(secId);
                                    const labelValue = themeConfig.sectionLabels?.[secId] ?? SECTION_LABELS[secId];
                                    return (
                                        <div
                                            key={secId}
                                            className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg bg-dark/50 border border-dark text-xs font-mono"
                                        >
                                            <input
                                                type="text"
                                                value={labelValue}
                                                onChange={(e) => onUpdateTheme({
                                                    ...themeConfig,
                                                    sectionLabels: {
                                                        ...themeConfig.sectionLabels,
                                                        [secId]: e.target.value,
                                                    },
                                                })}
                                                className={`flex-1 min-w-0 px-1.5 py-0.5 rounded bg-transparent border border-transparent focus:border-primary focus:bg-dark focus:outline-none ${
                                                    isHidden ? 'line-through text-text-muted' : 'text-text'
                                                }`}
                                            />
                                            <div className="flex items-center gap-0.5 shrink-0">
                                                <button
                                                    onClick={() => moveSectionOrder(idx, -1)}
                                                    disabled={idx === 0}
                                                    className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                >
                                                    <ArrowUp size={12} />
                                                </button>
                                                <button
                                                    onClick={() => moveSectionOrder(idx, 1)}
                                                    disabled={idx === themeConfig.sectionOrder.length - 1}
                                                    className="p-1 text-text-muted hover:text-text disabled:opacity-30 cursor-pointer"
                                                >
                                                    <ArrowDown size={12} />
                                                </button>
                                                <button
                                                    onClick={() => toggleSectionVisibility(secId)}
                                                    className={`p-1 cursor-pointer ${isHidden ? 'text-text-muted' : 'text-primary'}`}
                                                    title={isHidden ? 'Show Section' : 'Hide Section'}
                                                >
                                                    {isHidden ? <EyeOff size={13} /> : <Eye size={13} />}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'json' ? (
                    /* JSON QUICK EDITOR TAB */
                    <div className="flex flex-col h-full space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-text">Raw Resume JSON</span>
                            <button
                                onClick={() => {
                                    try {
                                        const parsed = JSON.parse(jsonDraft);
                                        if (!parsed || typeof parsed !== 'object' || !parsed.title) {
                                            setJsonError('JSON must include at least a "title" field.');
                                            return;
                                        }
                                        setJsonError('');
                                        onUpdateResume({
                                            ...resume,
                                            ...parsed,
                                        });
                                    } catch (err) {
                                        setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
                                    }
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary text-white text-[11px] font-mono font-semibold hover:bg-primary-light cursor-pointer"
                            >
                                <Check size={12} />
                                <span>Apply JSON</span>
                            </button>
                        </div>
                        {jsonError && (
                            <div className="p-2 rounded-lg bg-red-500/15 border border-red-500/30 text-[11px] font-mono text-red-400">
                                {jsonError}
                            </div>
                        )}
                        <textarea
                            value={jsonDraft}
                            onChange={(e) => setJsonDraft(e.target.value)}
                            spellCheck={false}
                            className="flex-1 min-h-[380px] w-full p-2.5 rounded-xl bg-dark border border-white/10 text-[11px] font-mono text-text focus:outline-none focus:border-primary resize-none custom-scrollbar"
                        />
                    </div>
                ) : (
                    /* JD TAILOR TAB */
                    (() => {
                        const resumeCorpus = [
                            resume.title,
                            resume.summary,
                            ...resume.skills.map(s => `${s.category} ${s.items}`),
                            ...resume.experiences.flatMap(e => [e.role, e.company, ...e.highlights]),
                            ...resume.projects.flatMap(p => [p.name, ...p.highlights]),
                        ].join(' ').toLowerCase();

                        const commonTechKeywords = [
                            'React', 'React Native', 'TypeScript', 'JavaScript', 'Node.js', 'Next.js',
                            'Kotlin', 'Java', 'Swift', 'Flutter', 'Dart', 'Python', 'Go', 'C++', 'Rust',
                            'AWS', 'Docker', 'Kubernetes', 'Firebase', 'Supabase', 'PostgreSQL', 'MongoDB',
                            'SQLite', 'Redis', 'GraphQL', 'REST', 'WebSockets', 'WebRTC', 'CI/CD', 'Git',
                            'Linux', 'Redux', 'Tailwind', 'Jetpack Compose', 'Android', 'iOS', 'Microservices',
                            'System Design', 'SQL', 'NoSQL', 'Jest', 'Playwright', 'Testing', 'Agile',
                        ];

                        const jdLower = jdText.toLowerCase();
                        const jdKeywords = jdText.trim()
                            ? commonTechKeywords.filter(kw => jdLower.includes(kw.toLowerCase()))
                            : [];
                        const matched = jdKeywords.filter(kw => resumeCorpus.includes(kw.toLowerCase()));
                        const missing = jdKeywords.filter(kw => !resumeCorpus.includes(kw.toLowerCase()));
                        const matchScore = jdKeywords.length > 0 ? Math.round((matched.length / jdKeywords.length) * 100) : 0;

                        return (
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <div className="text-xs font-mono font-bold text-text flex items-center gap-1.5">
                                        <Target size={13} className="text-primary" />
                                        <span>Tailor to Job Description</span>
                                    </div>
                                    <p className="text-[11px] text-text-muted">
                                        Paste a JD below to analyze matching &amp; missing skills/tech stack and add them to your resume.
                                    </p>
                                    <textarea
                                        rows={6}
                                        value={jdText}
                                        onChange={(e) => setJdText(e.target.value)}
                                        placeholder="Paste job description, requirements, and tech stack here..."
                                        className="w-full p-2.5 rounded-xl bg-dark border border-white/10 text-xs text-text focus:outline-none focus:border-primary resize-y"
                                    />
                                </div>

                                {jdKeywords.length > 0 && (
                                    <div className="space-y-3 p-3 rounded-xl bg-dark/60 border border-dark">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-mono font-bold text-text">JD Keyword Match</span>
                                            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-primary/20 text-primary">
                                                {matchScore}% ({matched.length}/{jdKeywords.length})
                                            </span>
                                        </div>

                                        {matched.length > 0 && (
                                            <div className="space-y-1">
                                                <div className="text-[10px] font-mono uppercase text-emerald-400">Matched in Resume</div>
                                                <div className="flex flex-wrap gap-1">
                                                    {matched.map(kw => (
                                                        <span key={kw} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                                            {kw}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {missing.length > 0 && (
                                            <div className="space-y-2">
                                                <div className="text-[10px] font-mono uppercase text-amber-400">Missing from Resume</div>
                                                <div className="flex flex-wrap gap-1">
                                                    {missing.map(kw => (
                                                        <span key={kw} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                                            {kw}
                                                        </span>
                                                    ))}
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        const existingIdx = resume.skills.findIndex(s => s.category === 'JD-Tailored Stack');
                                                        const nextSkills = [...resume.skills];
                                                        if (existingIdx >= 0) {
                                                            const merged = Array.from(new Set([
                                                                ...nextSkills[existingIdx].items.split(',').map(s => s.trim()).filter(Boolean),
                                                                ...missing,
                                                            ])).join(', ');
                                                            nextSkills[existingIdx] = { ...nextSkills[existingIdx], items: merged };
                                                        } else {
                                                            nextSkills.push({ category: 'JD-Tailored Stack', items: missing.join(', ') });
                                                        }
                                                        onUpdateResume({ ...resume, skills: nextSkills });
                                                    }}
                                                    className="w-full py-1.5 rounded-lg bg-primary text-white text-xs font-mono font-semibold hover:bg-primary-light cursor-pointer"
                                                >
                                                    + Add Missing Skills to Resume
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })()
                )}
            </div>

            {/* Footer Reset Bar */}
            <div className="p-2.5 border-t border-dark bg-dark/60 flex items-center justify-between gap-2 shrink-0">
                <button
                    onClick={activeTab === 'content' ? onResetResume : onResetTheme}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono text-text-muted hover:text-text hover:bg-dark transition-colors cursor-pointer"
                >
                    <RotateCcw size={12} />
                    <span>{activeTab === 'content' ? 'Reset Track Data' : 'Reset Theme'}</span>
                </button>
                <span className="text-[10px] font-mono text-emerald-500">Auto-saved locally</span>
            </div>
        </div>
    );
};

export default ResumeEditorPanel;
