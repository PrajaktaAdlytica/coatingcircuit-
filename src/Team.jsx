import React, { useEffect } from "react";
import "./team.css";

const people = [
  {
    "name": "Rūta Vaitiekūnaitė",
    "role": "Process quality research",
    "bio": "Studies how quality teams reconstruct what a recorded flush actually covered.",
    "image": "/team-portraits/ruta-vaitiekunaite.jpg"
  },
  {
    "name": "Akihiko Morisawa",
    "role": "Industrial data engineering",
    "bio": "Connects event exports, changeover tickets, and branch tags for retrospective review.",
    "image": "/team-portraits/akihiko-morisawa.jpg"
  },
  {
    "name": "Njeri Wekesa",
    "role": "Product design",
    "bio": "Designs the review workspace around the evidence operators and quality teams already use.",
    "image": "/team-portraits/njeri-wekesa.jpg"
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
          <p className="portfolio-team-location">Global team</p>
          <Heading className="portfolio-team-heading" id="team-heading">Meet the CoatingCircuit team</Heading>
          <p>Process quality, plant records, and the decisions that join them.</p>
        </header>
        <ul className="portfolio-team-profiles" role="list">
          {people.map(({ name, role, bio, image }) => (
            <li key={name}>
              <article className="portfolio-team-profile">
                <div className="portfolio-team-photo">
                  <img src={image} alt="" width="508" height="824" loading="lazy" decoding="async" />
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
        {showPageLink && <p className="portfolio-team-page-link"><a href="/team">View the Team page</a></p>}
        <p className="portfolio-team-note">Illustrative team profiles with generated portraits.</p>
      </div>
    </section>
  );
}
