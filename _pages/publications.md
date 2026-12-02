---
title: "Publications"
layout: gridlay
sitemap: false
permalink: /publications/
---

# Publications

Find the [full list of publications](#paper-publications) below.

<div class="row publication-highlights">
{% for paper in site.data.publist %}{% if paper.highlight %}
<div class="col-sm-6 clearfix">
<div class="well">
<article class="publication-highlight">
  <h2 class="publication-title">{{ paper.title | escape }}</h2>
  <p>{{ paper.summary | escape }}</p>
  <p><em>{{ paper.authors }}</em></p>
  <p><strong><a href="https://doi.org/{{ paper.doi }}">{{ paper.display | escape }} ({{ paper.year }})</a></strong></p>
</article>
</div>
</div>
{% endif %}{% endfor %}
</div>

## Paper publications

<div class="publication-list paper-publications">
{% assign paper_publications = site.data.publist | where: "category", "paper" %}
{% for paper in paper_publications %}
<p class="publication-entry">
  <strong>{{ paper.title | escape }}</strong><br>
  <em>{{ paper.authors }}</em><br>
  {% if paper.doi %}<a href="https://doi.org/{{ paper.doi }}">{{ paper.display | escape }} ({{ paper.year }})</a>{% else %}{{ paper.display | escape }} ({{ paper.year }}){% endif %}
</p>
{% endfor %}
</div>

## Other publications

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



[Research]({{ '/research/' | relative_url }}) · [Teaching]({{ '/teaching/' | relative_url }}) · [Academic service]({{ '/academic-service/' | relative_url }}) · [Consulting]({{ '/consulting/' | relative_url }})
