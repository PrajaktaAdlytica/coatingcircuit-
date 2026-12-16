import React, { useEffect } from "react";
import "./team.css";

const people = [
  {
    "name": "Rūta Vaitiekūnaitė",
    "role": "Process quality research",
    "bio": "Studies how quality teams reconstruct what a recorded flush actually covered.",
    "image": "/team-portraits/ruta-vaitiekunaite.webp"
  },
  {
    "name": "Akihiko Morisawa",
    "role": "Industrial data engineering",
    "bio": "Connects event exports, changeover tickets, and branch tags for retrospective review.",
    "image": "/team-portraits/akihiko-morisawa.webp"
  },
  {
    "name": "Njeri Wekesa",
    "role": "Product design",
    "bio": "Designs the review workspace around the evidence operators and quality teams already use.",
    "image": "/team-portraits/njeri-wekesa.webp"
  }
];

export function Team({ standalone = false, showPageLink = false }) {
  const Heading = standalone ? "h1" : "h2";
  useEffect(() => {
    if (!window.location.hash.endsWith("#team")) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("team")?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="portfolio-team team-coatingcircuit" id="team" aria-labelledby="team-heading">
      <div className="portfolio-team-inner">
        <header className="portfolio-team-intro">
          <p className="portfolio-team-location">Global team · Illustrative portraits</p>
          <Heading className="portfolio-team-heading" id="team-heading">Meet the CoatingCircuit team</Heading>
          <p>We trace each changeover from the operator’s ticket to the branches the flush reached.</p>
        </header>
        <ul className="portfolio-team-profiles" role="list">
          {people.map(({ name, role, bio, image }) => (
            <li key={name}>
              <article className="portfolio-team-profile">
                <div className="portfolio-team-photo">
                  <img src={image} alt="" width="502" height="502" loading="lazy" decoding="async" />
                </div>
                <div className="portfolio-team-copy">
                  <h3>{name}</h3>
                  <p className="portfolio-team-role">{role}</p>
                  <p>{bio}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        {showPageLink && <p className="portfolio-team-page-link"><a href="/team">Meet the team →</a></p>}
      </div>
    </section>
  );
}
