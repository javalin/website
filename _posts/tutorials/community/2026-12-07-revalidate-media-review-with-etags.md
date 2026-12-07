---
layout: tutorial
official: false
title: Revalidate a media review endpoint with Javalin ETags
permalink: /tutorials/revalidate-media-review-with-etags
summarytitle: Revalidate a JSON endpoint with ETags
summary: Use a conditional GET to avoid downloading an unchanged JSON record.
date: 2026-12-07
author: Zhang Bo
language: ["java"]
rightmenu: true
---

A review dashboard polls a JSON endpoint while a video is waiting for approval. When the record stays the same, the next poll only needs to know that it can keep using its cached copy. Give Javalin an `ETag` based on the JSON bytes. It can then return `304 Not Modified` when the client sends that same tag back.

This example serves one local JSON file on a fixed route. The file stands in for a record already written by an import worker. You can test the complete HTTP exchange with Java 17, Maven, and curl.

## Serve the review record

Create a Maven project with this `pom.xml`:

```xml
<project>
    <modelVersion>4.0.0</modelVersion>
    <groupId>example</groupId>
    <artifactId>media-review-etags</artifactId>
    <version>1.0.0</version>
    <properties>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
    </properties>
    <dependencies>
        <dependency>
            <groupId>io.javalin</groupId>
            <artifactId>javalin</artifactId>
            <version>7.2.4</version>
        </dependency>
    </dependencies>
</project>
```

Save this as `src/main/java/MediaReview.java`:

```java
import io.javalin.Javalin;

import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;

public class MediaReview {
    public static void main(String[] args) {
        Path reviewFile = Path.of("review.json");

        Javalin.create(config -> {
            config.jetty.host = "127.0.0.1";

            config.routes.get("/review/clip-42", ctx -> {
                byte[] body = Files.readAllBytes(reviewFile);
                byte[] digest = MessageDigest.getInstance("SHA-256").digest(body);
                String etag = "\"" + HexFormat.of().formatHex(digest) + "\"";

                ctx.header("ETag", etag);
                ctx.header("Cache-Control", "private, no-cache");
                ctx.contentType("application/json");
                ctx.result(body);
            });
        }).start(7070);
    }
}
```

Create `review.json` and start the app from the same directory:

```sh
printf '%s\n' '{"id":"clip-42","durationSeconds":18,"status":"queued"}' > review.json
mvn compile org.codehaus.mojo:exec-maven-plugin:3.5.0:java -Dexec.mainClass=MediaReview
```

The digest comes from the bytes the handler returns. The quotes make it a valid HTTP entity tag. The `private` directive limits caching to the client. The `no-cache` directive lets that client store the response and tells it to revalidate before reuse. If policy requires that a review record never be stored in a cache, use `no-store`.

## Revalidate the record

Open another terminal in the project directory. Save the first response body and capture its validator exactly as returned, including the quotes:

```sh
url=http://127.0.0.1:7070/review/clip-42
curl -sS -D headers.txt -o cached.json -w '%{http_code}\n' "$url"
etag=$(awk 'tolower($1) == "etag:" { sub(/\r$/, "", $2); print $2 }' headers.txt)
printf '%s\n' "$etag"
```

The status is `200`. Send the captured tag on the next request:

```sh
curl -sS -D - -o /dev/null -H "If-None-Match: $etag" "$url"
```

The response is `304 Not Modified` without a body. The cached JSON remains available in `cached.json`. This example tests the exact single-tag check in Javalin 7.2.4. If your service must accept weak tags, tag lists, or `*`, add tests for the full `If-None-Match` grammar and handle those forms before writing the response.

Now change the stored record and send the old tag again:

```sh
printf '%s\n' '{"id":"clip-42","durationSeconds":18,"status":"approved"}' > review.next.json
mv review.next.json review.json
curl -sS -i -H "If-None-Match: $etag" "$url"
```

The server returns `200`, a different `ETag`, and the updated record. A polling client can replace both its cached body and saved tag with these new values.

## Keep the upstream lookup outside the route

Javalin still runs the handler and reads the local representation on a conditional request. Keep the paid upstream lookup in the import worker so dashboard polls only read stored data. For one example of the upstream boundary, see the [EasyDown API docs](https://easydown.org/docs/en/api). I develop EasyDown, a paid API for supported public media links. The local JSON uses an application-owned format and the sample runs entirely offline after Maven has fetched its dependencies.
