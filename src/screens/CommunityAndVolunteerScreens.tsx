import React, { useState } from 'react';
import { Award, Calendar, Heart, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import type { ChildProfile, CommunityPost, LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';
import {
  COMMUNITY_EVENTS,
  PARENT_GROUPS,
  VOLUNTEER_ROLES,
} from '../data/content';
import { BackHeader, Button, Card } from '../components/ui';

/* ========================================================================
   COMMUNITY SCREEN
   ======================================================================== */
interface CommunityScreenProps {
  lang: LanguageCode;
  profile: ChildProfile;
  posts: CommunityPost[];
  rsvpIds: string[];
  joinedGroupIds: string[];
  onToggleRsvp: (id: string) => void;
  onToggleGroup: (id: string) => void;
  onAddPost: (text: string) => void;
  onToggleLike: (postId: string) => void;
  onBack: () => void;
}

export function CommunityScreen({
  lang,
  profile,
  posts,
  rsvpIds,
  joinedGroupIds,
  onToggleRsvp,
  onToggleGroup,
  onAddPost,
  onToggleLike,
  onBack,
}: CommunityScreenProps) {
  const t = getTranslation(lang);
  const [section, setSection] = useState<'events' | 'groups' | 'chat'>('events');
  const [draft, setDraft] = useState('');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddPost(draft.trim());
    setDraft('');
  };

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.communityTitle} onBack={onBack} backLabel={t.back} />

      <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFECE3] rounded-[16px]" role="tablist">
        {(
          [
            { id: 'events', label: t.localEvents },
            { id: 'groups', label: t.parentGroups },
            { id: 'chat', label: t.chatBoard },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={section === tab.id}
            onClick={() => setSection(tab.id)}
            className={`min-h-[44px] px-1 rounded-[13px] text-[13px] font-bold truncate cursor-pointer ${
              section === tab.id ? 'bg-white text-[#1F2937] shadow-sm' : 'text-[#6B7280]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {section === 'events' && (
        <div className="flex flex-col gap-3">
          {COMMUNITY_EVENTS.map((ev) => {
            const going = rsvpIds.includes(ev.id);
            return (
              <Card key={ev.id} className="p-4 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[17px] font-extrabold text-[#1F2937]">{ev.title}</div>
                    <div className="text-[14px] font-bold text-[#1E776C] mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>{ev.when}</span>
                    </div>
                  </div>
                </div>
                <p className="text-[15px] text-[#6B7280]">{ev.shortLine}</p>
                <Button
                  variant={going ? 'secondary' : 'primary'}
                  onClick={() => onToggleRsvp(ev.id)}
                >
                  {going ? t.goingBtn : t.rsvpBtn}
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {section === 'groups' && (
        <div className="flex flex-col gap-3">
          {PARENT_GROUPS.map((grp) => {
            const joined = joinedGroupIds.includes(grp.id);
            return (
              <Card key={grp.id} className="p-4 flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#2A9D8F]/14 flex items-center justify-center text-[#1E776C] shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[16px] font-extrabold text-[#1F2937]">{grp.name}</div>
                    <div className="text-[13px] text-[#6B7280] tabular-nums">
                      {grp.members + (joined ? 1 : 0)} members · {grp.shortLine}
                    </div>
                  </div>
                </div>
                <Button
                  variant={joined ? 'secondary' : 'primary'}
                  onClick={() => onToggleGroup(grp.id)}
                >
                  {joined ? t.joinedGroup : t.joinGroup}
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {section === 'chat' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-[14px] bg-[#2A9D8F]/10 text-[13px] font-bold text-[#1E776C]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.moderatedNote}</span>
          </div>

          <form onSubmit={handlePost} className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.writePostPlaceholder}
              aria-label={t.writePostPlaceholder}
              className="flex-1 h-12 px-4 rounded-[14px] bg-white border border-[#E5E0D5] text-[15px]"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="h-12 px-4 rounded-[14px] bg-[#2A9D8F] text-white font-bold text-[15px] disabled:opacity-50 cursor-pointer"
            >
              {t.postBtn}
            </button>
          </form>

          {posts.map((post) => (
            <Card key={post.id} className="p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[13px] text-[#6B7280]">
                <span className="font-extrabold text-[#1F2937]">
                  {post.author} · {post.borough || profile.borough}
                </span>
                <span>{post.timeAgo}</span>
              </div>
              <p className="text-[16px] text-[#1F2937] leading-snug">{post.text}</p>
              <div className="flex items-center gap-4 pt-1 text-[14px] font-bold text-[#6B7280]">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      post.liked ? 'fill-[#E63946] text-[#E63946]' : 'text-[#6B7280]'
                    }`}
                  />
                  <span className="tabular-nums">{post.likes}</span>
                </button>
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4" />
                  <span className="tabular-nums">{post.replies.length}</span>
                </span>
              </div>
              {post.replies.length > 0 && (
                <div className="pt-2 border-t border-[#F1EDE3] flex flex-col gap-1">
                  {post.replies.map((r) => (
                    <div key={r.id} className="text-[14px] text-[#4B5563]">
                      <strong className="text-[#1F2937]">{r.author}:</strong> {r.text}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ========================================================================
   VOLUNTEER SCREEN
   ======================================================================== */
interface VolunteerScreenProps {
  lang: LanguageCode;
  hours: number;
  appliedIds: string[];
  onApplyRole: (id: string) => void;
  onLogHour: () => void;
  onBack: () => void;
}

export function VolunteerScreen({
  lang,
  hours,
  appliedIds,
  onApplyRole,
  onLogHour,
  onBack,
}: VolunteerScreenProps) {
  const t = getTranslation(lang);

  return (
    <div className="px-6 pt-4 pb-6 flex flex-col gap-4">
      <BackHeader title={t.volunteerTitle} onBack={onBack} backLabel={t.back} />
      <p className="text-[15px] text-[#6B7280] -mt-3">{t.volunteerSub}</p>

      {/* Hours Counter */}
      <Card className="bg-[#2A9D8F] text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
            <Award className="w-6 h-6 text-[#F4C95D]" />
          </div>
          <div>
            <div className="text-[14px] opacity-90 font-semibold">{t.hoursLogged}</div>
            <div className="text-[26px] font-extrabold tabular-nums leading-tight">
              {hours} hrs
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogHour}
          className="min-h-[44px] px-4 rounded-[14px] bg-white text-[#1E776C] font-extrabold text-[14px] cursor-pointer"
        >
          + 2 hrs
        </button>
      </Card>

      {/* Roles List */}
      <div className="flex flex-col gap-3">
        {VOLUNTEER_ROLES.map((role) => {
          const applied = appliedIds.includes(role.id);
          return (
            <Card key={role.id} className="p-4 flex flex-col gap-2.5">
              <div>
                <div className="text-[17px] font-extrabold text-[#1F2937]">{role.title}</div>
                <div className="text-[14px] font-bold text-[#1E776C] mt-0.5">
                  {role.org} · {role.hours}
                </div>
                <p className="text-[14px] text-[#6B7280] mt-1">{role.uniNote}</p>
              </div>
              <Button
                variant={applied ? 'secondary' : 'primary'}
                onClick={() => onApplyRole(role.id)}
              >
                {applied ? t.interestSent : t.imInterested}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
