---
published: true
title: "Teaching"
description: "Teaching and marking appointments in engineering management and mechanical engineering at the University of Alberta and IIT Delhi."
layout: gridlay
sitemap: false
permalink: /teaching/
---

# Teaching

<p class="page-lead">I have supported teaching in engineering management and mechanical engineering at the University of Alberta and the Indian Institute of Technology Delhi. Teaching and marking appointments are listed below, with the most recent first.</p>

{% assign teaching_years = site.data.teaching | group_by: "year" %}
<nav markdown="0" class="section-nav" aria-label="Teaching years">
{% for teaching_year in teaching_years %}
  <a href="#teaching-{{ teaching_year.name | escape }}">{{ teaching_year.name | escape }}</a>
{% endfor %}
</nav>

{% for teaching_year in teaching_years %}
<section markdown="0" class="teaching-year" aria-labelledby="teaching-{{ teaching_year.name }}">
<h2 id="teaching-{{ teaching_year.name }}">{{ teaching_year.name }}</h2>
<ul class="teaching-appointments">
{% for appointment in teaching_year.items %}
<li>
  <p class="teaching-term">{{ appointment.semester | escape }}</p>
  <h3 class="teaching-course"><span>{{ appointment.code | escape }}</span> · {{ appointment.course | escape }}</h3>
  <p class="teaching-details"><strong>{{ appointment.role | escape }}</strong> · {{ appointment.institution | escape }}</p>
</li>
{% endfor %}
</ul>
</section>
{% endfor %}

