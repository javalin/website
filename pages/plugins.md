---
layout: default
title: Plugin store
rightmenu: false
permalink: /plugins/
description: "Javalin plugins — CORS, OpenAPI, rendering, SSL, Micrometer, GraphQL, JavalinVue, and more."
---

<script>{% include plugins/pluginCard.js %}</script>
<style>{% include plugins/pluginCard.css %}</style>

<h1 class="no-margin-top">Plugins</h1>
This page contains an overview of official and unofficial Javalin plugins.
If you find an issue with a plugin and the plugin owner refuses to address it,
please report it on GitHub (link in plugin card).

<div class="jv-card-list">
{% include plugins/pluginCard.html
    title="OpenAPI Annotation Processor"
    description="
        This OpenAPI plugin replaces the old DSL + annotation setup that was
        available before Javalin 5.
        Features:
        <ul>
            <li>Reflection free, does not perform any extra operations at runtime</li>
            <li>Uses @OpenApi to simplify migration from bundled OpenApi implementation</li>
            <li>Provides better projection of OpenAPI specification</li>
            <li>Schema validation through Swagger core module</li>
        </ul>
    "
    bundled="false"
    author="dzikoysk"
    docsUrl="https://javalin.github.io/javalin-openapi/"
    ratingIssueNr="133"
%}

{% include plugins/pluginCard.html
    title="SSL Helpers"
    description="
        SSL configuration made easy. This plugin provides a simple way to configure SSL for Javalin, just the same way you would configure Javalin itself. Support for PEM, PKCS12, and JKS formats, as well as HTTP/2.
    "
    bundled="false"
    author="zugazagoitia"
    docsUrl="/plugins/ssl-helpers"
    ratingIssueNr="134"
%}

{% include plugins/pluginCard.html
    title="JavalinVue"
    description="
        JavalinVue let's you create simple Vue frontends without having a frontend build pipeline.
        It uses Vue single-file components with Javalin's server side routing,
        and automatically includes only the Vue code required per route.
        It's ideal for rapid prototyping and creation of websites/web-portals.
    "
    bundled="true"
    author="tipsy,TareqK"
    docsUrl="/plugins/javalinvue"
    ratingIssueNr="132"
%}

{% include plugins/pluginCard.html
    title="Javalin Rendering"
    description="
        The javalin-rendering artifact is an optional module for the Javalin web framework that 
        provides a simple way to render HTML using popular template engines. 
        The javalin-rendering artifact includes default implementations for several template engines, 
        including JTE, Mustache, Velocity, Pebble, Handlebars, and Thymeleaf.
    "
    bundled="false"
    author="tipsy"
    docsUrl="/plugins/rendering"
    ratingIssueNr="228"
%}

{% include plugins/pluginCard.html
    title="CORS"
    description="
        The CORS plugin bundles the functionality to set CORS headers for some or all origins
        as required.
    "
    bundled="true"
    author="Playacem"
    docsUrl="/plugins/cors"
    ratingIssueNr="147"
%}

{% include plugins/pluginCard.html
    title="GraphQL"
    description="
        This plugin allows implementing the
        <a href='https://graphql.org/'>GraphQL</a>
        specification with a few easy steps.
    "
    bundled="false"
    author="7agustibm"
    docsUrl="https://github.com/javalin/javalin-graphql"
    ratingIssueNr="150"
%}

{% include plugins/pluginCard.html
    title="JavalinMithril"
    description="
        This is a <a href='https://mithril.js.org/'>Mithril.js</a> plugin.
        It allows you to use Mithril.js and Server Side Routing and State Injection to create multi-page applications
        with Javalin. It is heavily inspired by the JavalinVue plugin.
    "
    bundled="false"
    author="TareqK"
    docsUrl="https://github.com/javalin/javalin-mithril"
    ratingIssueNr="151"
%}

{% include plugins/pluginCard.html
    title="RouteOverview"
    description="
        The route overview provides you with a HTML and/or JSON overview of all the routes
        registered on your Javalin application. Perfect for debugging!
    "
    bundled="true"
    author="tipsy"
    docsUrl="/plugins/routeoverview"
    ratingIssueNr="135"
%}

{% include plugins/pluginCard.html
    title="DevLogging"
    description="
        The development debugging logger catches most of the interesting stuff about requests
        and responses, and logs it in an easy to read manner. It works both for
        HTTP and WebSocket requests. Only intended for use during development and/or debugging.
    "
    bundled="true"
    author="tipsy"
    docsUrl="/plugins/devlogging"
    ratingIssueNr="139"
%}

{% include plugins/pluginCard.html
    title="Micrometer Plugin"
    description="
        The Micrometer plugin provides a simple way to add metrics to your Javalin application.
        It uses the <a href='https://micrometer.io/'>Micrometer</a> library to collect metrics.
    "
    bundled="false"
    author="jkschneider"
    docsUrl="/plugins/micrometer"
    ratingIssueNr="137"
%}

{% include plugins/pluginCard.html
    title="Paymos Webhooks"
    description="
        Fail-closed webhook verification and RFC 9457 ProblemDetails plugin for
        <a href='https://paymos.io/docs/webhooks/verify'>Paymos</a>.
        Provides constant-time X-Webhook-Signature HMAC-SHA256 verification with dual-secret rotation,
        bounded 1 MiB body buffering with downstream replay, replay deduplication, and request signing.
    "
    bundled="false"
    author="Paymos-labs"
    docsUrl="https://github.com/Paymos-labs/javalin-paymos"
%}
</div>
