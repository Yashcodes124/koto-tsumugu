import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Link2,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type {
  CommunityResource,
  CommunityResourceCategory,
  CommunityResourceLevel,
  CommunityResourceType,
} from '../../types/community';
import { COMMUNITY_CATEGORIES, RESOURCE_TYPE_META } from '../../data/communityResources';
import {
  formatBytes,
  isLinkOnlyResourceType,
  validateUploadFile,
} from '../../utils/communityValidation';
import { communityRepository } from '../../services/communityRepository';

interface ResourceUploadModalProps {
  userId: string;
  uploaderName: string;
  onClose: () => void;
  onSubmitted: (resource: CommunityResource) => void;
}

const LEVEL_OPTIONS: CommunityResourceLevel[] = [
  'Foundation',
  'N5',
  'N4',
  'N3',
  'N2',
  'N1',
  'General',
];

const TYPE_OPTIONS: CommunityResourceType[] = [
  'pdf',
  'study_notes',
  'worksheet',
  'vocab_csv',
  'flashcard_deck',
  'youtube_link',
  'website_link',
  'other',
];

export const ResourceUploadModal: React.FC<ResourceUploadModalProps> = ({
  userId,
  uploaderName,
  onClose,
  onSubmitted,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CommunityResourceCategory>('kanji_worksheets');
  const [level, setLevel] = useState<CommunityResourceLevel>('N5');
  const [resourceType, setResourceType] = useState<CommunityResourceType>('pdf');
  const [language, setLanguage] = useState('English / Japanese');
  const [tagsRaw, setTagsRaw] = useState('kanji, n5, study-guide');
  const [externalUrl, setExternalUrl] = useState('');
  const [sourceAttribution, setSourceAttribution] = useState('');
  const [licenseDeclaration, setLicenseDeclaration] = useState(
    'Original personal study notes shared under CC BY-NC 4.0 for KOTO learners.'
  );
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [progressStep, setProgressStep] = useState(0);

  const linkOnly = isLinkOnlyResourceType(resourceType);
  const typeMeta = RESOURCE_TYPE_META[resourceType];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const check = validateUploadFile(file);
    if (!check.valid) {
      setSelectedFile(null);
      setFileError(check.error ?? 'Invalid file selected.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!rightsConfirmed) {
      setSubmitError(
        'Please confirm that you own the rights or have permission to share this educational resource.'
      );
      return;
    }

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    setProgressStep(1);

    const result = await communityRepository.submitCommunityResource(
      userId,
      uploaderName,
      {
        title,
        description,
        category,
        level,
        resourceType,
        language,
        tags,
        externalUrl: externalUrl.trim() || undefined,
        sourceAttribution: sourceAttribution.trim() || undefined,
        licenseDeclaration,
      },
      linkOnly ? null : selectedFile,
      (pct) => {
        if (pct >= 100) setProgressStep(4);
        else if (pct >= 70) setProgressStep(3);
        else if (pct >= 30) setProgressStep(2);
      }
    );

    setSubmitting(false);

    if (result.error || !result.resource) {
      setProgressStep(0);
      setSubmitError(result.error ?? 'Could not submit resource. Please try again.');
      return;
    }

    onSubmitted(result.resource);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-resource-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2238]/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl my-auto rounded-[28px] bg-[#FFFDF8] border-2 border-[#E7DCCD] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-[#FFF1F2] via-[#FFFDF8] to-[#FEF3C7] border-b border-[#E7DCCD]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E5484D] text-white flex items-center justify-center shadow-xs">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="upload-resource-heading"
                className="text-lg font-extrabold text-[#1A2238]"
              >
                Share a Japanese Study Resource
              </h2>
              <p className="text-xs font-semibold text-[#64748B]">
                Uploading as <strong className="text-[#1A2238]">{uploaderName}</strong> · Enters
                Pending Review before public listing
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="w-9 h-9 rounded-xl bg-white border border-[#E7DCCD] text-[#64748B] hover:text-[#1A2238] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 max-h-[78vh] overflow-y-auto"
        >
          {/* Moderation Policy Banner */}
          <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 flex items-start gap-2.5 text-xs text-[#92400E]">
            <ShieldCheck className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Human Review Required:</strong> New uploads start as{' '}
              <span className="font-extrabold">Pending Review</span> and stay private to you and
              KOTO moderators until approved. Never upload copyrighted commercial textbooks or
              pirated files.
            </p>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="res-title"
              className="block text-xs font-extrabold text-[#1A2238] mb-1"
            >
              Resource Title *
            </label>
            <input
              id="res-title"
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., JLPT N5 Particle Comparison Sheet (は vs が vs を)"
              className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3.5 py-2.5 text-sm font-semibold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          {/* Category, Level, Resource Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="res-category"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                Category *
              </label>
              <select
                id="res-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as CommunityResourceCategory)
                }
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
              >
                {COMMUNITY_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-level"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                JLPT Level *
              </label>
              <select
                id="res-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as CommunityResourceLevel)}
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
              >
                {LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="res-type"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                Resource Type *
              </label>
              <select
                id="res-type"
                value={resourceType}
                onChange={(e) => {
                  setResourceType(e.target.value as CommunityResourceType);
                  setFileError(null);
                }}
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {RESOURCE_TYPE_META[t].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* File Upload or HTTPS Link */}
          {!linkOnly && (
            <div className="rounded-2xl bg-[#FAF4E8] border-2 border-dashed border-[#D9C7AE] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1A2238]">
                  <FileText className="w-4 h-4 text-[#E5484D]" />
                  Attach Study File
                </span>
                <span className="text-[11px] font-bold text-[#64748B]">
                  {typeMeta.acceptHint}
                </span>
              </div>

              <input
                type="file"
                accept=".pdf,.csv,.txt,.md,.json,.zip,.apkg"
                onChange={handleFileChange}
                className="block w-full text-xs font-bold text-[#475569] file:mr-3 file:rounded-xl file:border-0 file:bg-[#1A2238] file:px-3.5 file:py-2 file:text-xs file:font-extrabold file:text-white hover:file:bg-[#334155] cursor-pointer"
              />

              {selectedFile && (
                <div className="rounded-xl bg-[#ECFDF5] border border-[#86EFAC] px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#166534] truncate">
                    {selectedFile.name}
                  </span>
                  <span className="font-extrabold text-[#15803D] shrink-0 ml-2">
                    {formatBytes(selectedFile.size)}
                  </span>
                </div>
              )}

              {fileError && (
                <p className="text-xs font-bold text-[#DC2626] flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {fileError}
                </p>
              )}
            </div>
          )}

          {/* External HTTPS URL */}
          <div>
            <label
              htmlFor="res-url"
              className="block text-xs font-extrabold text-[#1A2238] mb-1"
            >
              <span className="inline-flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5 text-[#0284C7]" />
                {linkOnly
                  ? `${typeMeta.label} URL *`
                  : 'Optional Reference HTTPS Link'}
              </span>
            </label>
            <input
              id="res-url"
              type="url"
              required={linkOnly}
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder={
                resourceType === 'youtube_link'
                  ? 'https://www.youtube.com/watch?v=...'
                  : 'https://example.org/japanese-study-guide'
              }
              className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3.5 py-2 text-sm font-semibold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="res-desc"
              className="block text-xs font-extrabold text-[#1A2238] mb-1"
            >
              Description & Study Tips *
            </label>
            <textarea
              id="res-desc"
              required
              minLength={10}
              maxLength={2000}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what learners will gain from this material, how to use it, and which topics it covers..."
              className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3.5 py-2 text-sm font-semibold text-[#1A2238] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          {/* Language, Tags, Attribution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="res-lang"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                Language *
              </label>
              <input
                id="res-lang"
                type="text"
                required
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238]"
              />
            </div>

            <div>
              <label
                htmlFor="res-tags"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                Tags (comma-separated, up to 8)
              </label>
              <input
                id="res-tags"
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="kanji, particles, jlpt-n5"
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="res-source"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                Author / Source Attribution
              </label>
              <input
                id="res-source"
                type="text"
                maxLength={300}
                value={sourceAttribution}
                onChange={(e) => setSourceAttribution(e.target.value)}
                placeholder="e.g., Created by me / NHK World / CC BY-SA"
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238]"
              />
            </div>

            <div>
              <label
                htmlFor="res-license"
                className="block text-xs font-extrabold text-[#1A2238] mb-1"
              >
                License / Rights Statement *
              </label>
              <input
                id="res-license"
                type="text"
                required
                minLength={5}
                maxLength={240}
                value={licenseDeclaration}
                onChange={(e) => setLicenseDeclaration(e.target.value)}
                className="w-full rounded-xl bg-white border-2 border-[#E7DCCD] px-3 py-2 text-xs font-bold text-[#1A2238]"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="mt-0.5 rounded border-[#D9C7AE]"
            />
            <span className="text-xs font-semibold text-[#334155] leading-snug">
              I confirm this resource is original, openly licensed, or a lawful public link, and
              does not infringe third-party copyright.
            </span>
          </label>

          {/* Segmented Upload Progress Indicator */}
          {submitting && (
            <div className="rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#0369A1]">
                <span>Uploading to private review storage...</span>
                <span>Step {progressStep} / 4</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-2 rounded-full transition-colors ${
                      step <= progressStep ? 'bg-[#0284C7]' : 'bg-[#E0F2FE]'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {submitError && (
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3 flex items-start gap-2 text-xs font-bold text-[#B91C1C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EFE7D8]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-2xl bg-[#FAF4E8] border border-[#E7DCCD] px-4 py-2.5 text-xs font-extrabold text-[#475569] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#E5484D] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#B91C1C] disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit for Moderation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
