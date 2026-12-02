---
published: true
title: "Teaching & Experience"
layout: gridlay
sitemap: false
permalink: /teaching/
---

# Teaching & Experience

## Teaching

<div class="teaching-table-wrap" role="region" aria-label="Teaching appointments" tabindex="0">
<table class="teaching-table">
  <caption>Teaching and marking appointments, newest first.</caption>
  <thead><tr><th scope="col">Year</th><th scope="col">Semester</th><th scope="col">Course</th><th scope="col">Institution</th><th scope="col">Role</th></tr></thead>
  <tbody>
  {% for appointment in site.data.teaching %}
  <tr>
    <th scope="row">{{ appointment.year }}</th>
    <td>{{ appointment.semester | escape }}</td>
    <td><span class="course-code">{{ appointment.code | escape }}</span><span class="course-title">{{ appointment.course | escape }}</span></td>
    <td>{{ appointment.institution | escape }}</td>
    <td>{{ appointment.role | escape }}</td>
  </tr>
  {% endfor %}
  </tbody>
</table>
</div>

## Research and professional experience

- **Graduate Research Assistant (PhD), University of Alberta** — September 2026–present.
- **Research Assistant, University of Alberta** — November 2025–August 2026.
- **Senior Consultant, Anthesis** — March 2024–February 2025.
- **Research Assistant, University of Alberta** — July 2023–March 2024.
- **Consultant, project for PwC Türkiye** — December 2022–February 2023.
- **Graduate Research Assistant (MSc), University of Alberta** — September 2019–June 2023.
- **Research Assistant, Indian Institute of Technology Delhi** — May 2018–July 2019.
- **Research Assistant, Indian Institute of Technology Delhi** — July 2014–April 2018.

## Academic service

- **Journal reviewer:** *Energy*, *Applied Energy* and the *Journal of Parasitic Diseases*.
- **Session Chair, Canadian Hydrogen Convention** — 2026 and 2025.
- **Representative, Mechanical Engineering Safety Committee** — 2022–2023.
- **Graduate Student Safety Committee service** — 2020–2022.
- **Volunteer, Canadian Hydrogen Convention** — 2022.

