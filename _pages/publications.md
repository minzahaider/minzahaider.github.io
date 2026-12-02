---
title: "Publications"
layout: gridlay
sitemap: false
permalink: /publications/
---

# Publications

## Research highlights

Two first-author papers on the transition to low-carbon road transportation. The [full publication list](#full-list-of-publications), [conference presentations](#conferences-and-presentations), [technical reports](#technical-reports) and [innovation](#innovation) appear below.

<div class="publication-highlights">
{% for paper in site.data.publist %}{% if paper.highlight %}
<article class="publication-highlight">
  <h3><a href="https://doi.org/{{ paper.doi }}">{{ paper.title | escape }}</a></h3>
  <p>{{ paper.summary | escape }}</p>
  <p class="citation-authors">{{ paper.authors }}</p>
  <p class="citation-source"><a href="https://doi.org/{{ paper.doi }}">{{ paper.display | escape }} ({{ paper.year }})</a></p>
</article>
{% endif %}{% endfor %}
</div>

## Full list of publications

<ol class="publication-list">
{% for paper in site.data.publist %}
<li>
  <h3>{% if paper.doi %}<a href="https://doi.org/{{ paper.doi }}">{{ paper.title | escape }}</a>{% else %}{{ paper.title | escape }}{% endif %}</h3>
  <p class="citation-authors">{{ paper.authors }}</p>
  <p class="citation-source"><em>{{ paper.display | escape }}</em> ({{ paper.year }}).{% if paper.doi %} <a href="https://doi.org/{{ paper.doi }}">DOI</a>{% endif %}</p>
</li>
{% endfor %}
</ol>

## Conferences and presentations

An asterisk (*) identifies the presenter or presenters.

### Oral presentations

<ol class="publication-list compact-list">
{% for presentation in site.data.conference_talks %}
<li>
  <h4>{% if presentation.url %}<a href="{{ presentation.url }}">{{ presentation.title | escape }}</a>{% else %}{{ presentation.title | escape }}{% endif %}</h4>
  <p class="citation-authors">{{ presentation.authors }}</p>
  <p class="citation-source">{{ presentation.conf | escape }}. {{ presentation.date | escape }}, {{ presentation.location | escape }}{% if presentation.virtual %} (virtual){% endif %}.</p>
</li>
{% endfor %}
</ol>

### Poster presentations

<ol class="publication-list compact-list">
{% for presentation in site.data.poster_presentations %}
<li>
  <h4>{% if presentation.url %}<a href="{{ presentation.url }}">{{ presentation.title | escape }}</a>{% else %}{{ presentation.title | escape }}{% endif %}</h4>
  <p class="citation-authors">{{ presentation.authors }}</p>
  <p class="citation-source">{{ presentation.conf | escape }}. {{ presentation.date | escape }}, {{ presentation.location | escape }}{% if presentation.virtual %} (virtual){% endif %}.{% if presentation.award %} <strong>{{ presentation.award | escape }}.</strong>{% endif %}</p>
</li>
{% endfor %}
</ol>

## Technical reports

<ol class="publication-list compact-list">
{% for report in site.data.technical_reports %}
<li>
  <h4>{{ report.title | escape }}</h4>
  <p class="citation-authors">{{ report.authors }}</p>
  <p class="citation-source">{{ report.details | escape }}</p>
</li>
{% endfor %}
</ol>

## Innovation

### LEAP–Quebec energy–emissions modelling framework

Co-inventor of the modelling framework developed for Quebec’s Ministry of Energy and Natural Resources (MERN). The framework combines transport technology adoption with energy and emissions modelling to assess policy scenarios through 2050. Contributions include model development, a transportation training manual, and workshops for government stakeholders.

[Explore the research areas]({{ '/research/' | relative_url }}) · [Teaching, positions and academic service]({{ '/teaching/' | relative_url }})
