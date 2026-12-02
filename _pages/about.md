---
title: "About"
layout: gridlay
sitemap: false
permalink: /about/
---

## About 


{% for member in site.data.pi %}

<div class="row">
  {% if member.photo %}<img src="{{ site.url }}{{ site.baseurl }}/images/teampic/{{ member.photo }}" class="img-responsive" width="30%" style="float: left" alt="{{ member.name }}" />{% endif %}
  <h3>{{ member.name }}</h3>
  <i style="font-size:20px">{{ member.info }}</i><br>

  {% if member.website %}<a href="{{ member.website }}" target="_blank"><i class="fa fa-home fa-3x"></i></a> {% endif %}
  {% if member.email %}<a href="mailto:{{ member.email }}" target="_blank"><i class="fa fa-envelope-square fa-3x"></i></a> {% endif %}
  {% if member.scholar %} <a href="{{ member.scholar }}" target="_blank"><i class="ai ai-google-scholar-square ai-3x"></i></a> {% endif %}
  {% if member.resume %}<a href="{{ site.resume_url }}" target="_blank" rel="noopener noreferrer">Résumé</a> {% endif %}
  {% if member.cv %} <a href="{{ member.cv }}" target="_blank"><i class="ai ai-cv-square ai-3x"></i></a> {% endif %}
  {% if member.github %} <a href="{{ member.github }}" target="_blank"><i class="fa fa-github-square fa-3x"></i></a> {% endif %}
  {% if member.researchgate %} <a href="{{ member.researchgate }}" target="_blank"><i class="ai ai-researchgate-square ai-3x"></i></a> {% endif %}
  <ul style="overflow: hidden">

  {% if member.number_educ == 1 %}
  <li> {{ member.education1 }} </li>
  {% endif %}

  {% if member.number_educ == 2 %}
  <li> {{ member.education1 }} </li>
  <li> {{ member.education2 }} </li>
  {% endif %}

  {% if member.number_educ == 3 %}
  <li> {{ member.education1 }} </li>
  <li> {{ member.education2 }} </li>
  <li> {{ member.education3 }} </li>
  {% endif %}

  {% if member.number_educ == 4 %}
  <li> {{ member.education1 }} </li>
  <li> {{ member.education2 }} </li>
  <li> {{ member.education3 }} </li>
  <li> {{ member.education4 }} </li>
  {% endif %}

  {% if member.number_educ == 5 %}
  <li> {{ member.education1 }} </li>
  <li> {{ member.education2 }} </li>
  <li> {{ member.education3 }} </li>
  <li> {{ member.education4 }} </li>
  <li> {{ member.education5 }} </li>
  {% endif %}

  {% if member.number_educ == 6 %}
  <li> {{ member.education1 }} </li>
  <li> {{ member.education2 }} </li>
  <li> {{ member.education3 }} </li>
  <li> {{ member.education4 }} </li>
  <li> {{ member.education5 }} </li>
  <li> {{ member.education6 }} </li>
  {% endif %}

  </ul>
</div>

{% endfor %}

## Background

I am an energy systems analyst and PhD researcher in Engineering Management at the University of Alberta. I work on integrated energy, emissions and financial analysis, with a focus on zero-emission transportation and energy-system transitions.

My research and professional experience spans university research, government advisory projects and consulting at Anthesis Group. I develop energy-modelling frameworks, assess technology and policy scenarios, and translate complex datasets into evidence-based recommendations for government and industry.

I use LEAP, Python and Excel for model development, scenario analysis and decision support. My work has included battery-electric and hydrogen fuel-cell vehicles, low-carbon fuels, energy efficiency, greenhouse gas accounting and financial appraisal.

## Teaching and mentoring

I have mentored students in energy-economy-environment modelling, scenario calibration and process automation, taught project-management courses, and supervised final-year energy projects.

## Professional service

I peer review for *Energy*, *Applied Energy* and the *Journal of Parasitic Diseases*. I have chaired sessions on hydrogen transmission, distribution, storage and decarbonization at the Canadian Hydrogen Convention.

{% if site.data.awards.size > 0 %}
## Awards

{% for award in site.data.awards %}
* {{ award.name }}
{% endfor %}
{% endif %}

[Read my résumé]({{ site.resume_url }}) for my professional experience and activities.
