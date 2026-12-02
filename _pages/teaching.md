---
published: true
title: "Teaching"
layout: gridlay
sitemap: false
permalink: /teaching/
---

# Teaching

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

