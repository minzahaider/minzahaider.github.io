---
title: "Publications"
description: "Journal papers, other publications, conference presentations, technical reports and modelling innovation."
layout: gridlay
sitemap: false
permalink: /publications/
---

# Publications

<p class="page-lead">Papers, presentations and reports from my research, alongside a modelling framework developed for government policy analysis.</p>

<nav markdown="0" class="section-nav" aria-label="Publication sections">
  <a href="#paper-publications">Papers</a>
  <a href="#other-publications">Other publications</a>
  <a href="#conferences-and-presentations">Conferences</a>
  <a href="#technical-reports">Reports</a>
  <a href="#innovation">Innovation</a>
</nav>

## Paper publications
{: #paper-publications}

{% assign paper_publications = site.data.publist | where: "category", "paper" %}
<div markdown="0" class="publication-grid paper-publications">
{% for paper in paper_publications %}
<article class="well publication-highlight">
  <h3 class="publication-title">{{ paper.title | escape }}</h3>
  <p class="publication-summary">{{ paper.summary | escape }}</p>
  <p class="citation-authors">{{ paper.authors }}</p>
  <p class="citation-source">{{ paper.display | escape }} ({{ paper.year }})</p>
  <div class="publication-actions">
    <a class="publication-action publication-action-primary" href="https://doi.org/{{ paper.doi }}" aria-label="DOI for {{ paper.title | escape }}">DOI</a>
    <button class="publication-action" type="button" data-toggle="collapse" data-target="#citation-{{ forloop.index }}" aria-expanded="false" aria-controls="citation-{{ forloop.index }}" aria-label="BibTeX citation for {{ paper.title | escape }}">BibTeX</button>
  </div>
  <div class="collapse publication-citation" id="citation-{{ forloop.index }}">
    <pre><code>{{ paper.bibtex | escape }}</code></pre>
  </div>
</article>
{% endfor %}
</div>

## Other publications
{: #other-publications}

<div class="publication-list other-publications">
{% assign other_publications = site.data.publist | where: "category", "other" %}
{% for paper in other_publications %}
<p class="publication-entry">
  <strong>{{ paper.title | escape }}</strong><br>
  <em>{{ paper.authors }}</em><br>
  {% if paper.doi %}<a href="https://doi.org/{{ paper.doi }}">{{ paper.display | escape }} ({{ paper.year }})</a>{% else %}{{ paper.display | escape }} ({{ paper.year }}){% endif %}
</p>
{% endfor %}
</div>

## Conferences and presentations
{: #conferences-and-presentations}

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
{: #technical-reports}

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
{: #innovation}

### LEAP–Quebec energy–emissions modelling framework

Co-inventor of the modelling framework developed for Quebec’s Ministry of Energy and Natural Resources (MERN). The framework combines transport technology adoption with energy and emissions modelling to assess policy scenarios through 2050. Contributions include model development, a transportation training manual, and workshops for government stakeholders.



[Research]({{ '/research/' | relative_url }}) · [Teaching]({{ '/teaching/' | relative_url }}) · [Academic service]({{ '/academic-service/' | relative_url }}) · [Consulting]({{ '/consulting/' | relative_url }})
