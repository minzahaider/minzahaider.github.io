---
title: "Talks"
layout: gridlay
sitemap: false
permalink: /talks/
---

# Talks

## Selected conference presentations

{% for presentation in site.data.conference_talks %}
* {% if presentation.url %}<a href="{{ presentation.url }}">{{ presentation.title }}</a>{% else %}{{ presentation.title }}{% endif %}<br/>
  <i>{{ presentation.conf }}</i>, {{ presentation.location }} ({{ presentation.year }}).
{% endfor %}

## Conference service

{% for service in site.data.conference_service %}
* {{ service.name }}
{% endfor %}

## Research communication

* [Interview on hydrogen and electric vehicle decarbonization and policy strategy](https://www.ualberta.ca/folio/2022/04/electric-and-hydrogen-vehicles-will-offer-a-green-bargain-for-albertas-transportation-sector.html), University of Alberta, 2022.
* [University of Alberta coverage of hydrogen transportation and clean-energy research](https://www.linkedin.com/posts/university-of-alberta_hydrogen-research-at-the-u-of-a-ugcPost-7190767189862338560-yWIl/).

[Contact me]({{ '/contact/' | relative_url }}) about research presentations and discussions.
