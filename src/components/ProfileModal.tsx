"use client";

import { useState } from "react";
import { PROFILES, type ProfileId } from "@/data/profiles";
import { EXPRESSIONS, type Expression } from "@/game/sprites/character";
import { Modal } from "./Modal";
import { PixelPortrait, type Who } from "./PixelPortrait";

const WHO: Record<ProfileId, Who> = { el: "him", ella: "her", perrita: "dog" };

export function ProfileModal({ id, onClose }: { id: ProfileId; onClose: () => void }) {
  const profile = PROFILES[id];
  const [expr, setExpr] = useState<Expression>(profile.favoriteExpression);
  const who = WHO[id];

  return (
    <Modal title={profile.name} onClose={onClose} accent={id === "el" ? "blue" : id === "ella" ? "pink" : "gold"}>
      <div className="profile">
        <div className="profile-portrait">
          <PixelPortrait who={who} expression={expr} scale={who === "dog" ? 8 : 7} />
          <div className="expr-picker" role="group" aria-label="Expresiones">
            {EXPRESSIONS.map((e) => (
              <button
                key={e.id}
                className={`pixel-btn tiny ${expr === e.id ? "active" : ""}`}
                onClick={() => setExpr(e.id)}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>
        <p className="profile-tagline">
          {profile.tagline}
          {profile.nicknameBy && (
            <>
              {" "}· <em>“{profile.nickname}”</em> <small>({profile.nicknameBy})</small>
            </>
          )}
        </p>
        <p className="profile-about">{profile.about}</p>
        <dl className="profile-facts">
          {profile.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  );
}
