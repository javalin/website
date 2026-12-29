---
layout: default
title: SSL Plugin
rightmenu: true
permalink: /plugins/ssl-helpers
description: "Configure HTTPS, HTTP/2, and mutual TLS in Javalin using the SSL plugin."
---

<div id="spy-nav" class="right-menu" markdown="1">
- [How does it work?](#how-does-it-work)
- [Getting Started](#getting-started)
- [Configuration options](#configuration-options)
  - [Connection options](#connection-options)
  - [Key loading options](#key-loading-options)
  - [Advanced configuration](#advanced-configuration)
- [Good to know](#good-to-know)
</div>

<h1 class="no-margin-top">SSL Plugin</h1>

The SSL plugin provides a simple way to configure SSL and HTTP/2 for Javalin, just the same way you would configure Javalin itself!

## How does it work?

The plugin provides a `SslConfig` class that can be used to configure this plugin, which can be later registered with Javalin. This class can be configured using a lambda the same way you would configure Javalin itself.

{% capture java %}
SslPlugin plugin = new SslPlugin(conf -> {
    conf.pemFromPath("certs/cert.pem", "certs/key.pem");
});

Javalin.create(javalinConfig -> {
    javalinConfig.plugins.register(plugin);
}).start();
{% endcapture %}
{% capture kotlin %}
val plugin = SslPlugin { conf ->
    conf.pemFromPath("/path/to/cert.pem", "/path/to/key.pem")
}

Javalin.create { javalinConfig ->
    javalinConfig.plugins.register(plugin)
}.start()
{% endcapture %}
{% include macros/docsSnippet.html java=java kotlin=kotlin %}

By default two connectors are created, one for HTTP and one for HTTPS. The HTTP connector is **NOT** configured to redirect all requests to the HTTPS connector
(this can be achieved using the bundled plugin: `javalinConfig.plugins.enableSslRedirects();`).
The default port for HTTP is 80 and for HTTPS is 443.

## Getting Started

Add the dependency:

<div class="multitab-code dependencies" data-tab="1">
<ul>
    <li data-tab="1">Maven</li>
    <li data-tab="2">Gradle</li>
</ul>

<div data-tab="1" markdown="1">
~~~markup
<dependency>
    <groupId>io.javalin.community.ssl</groupId>
    <artifactId>ssl-plugin</artifactId>
    <version>{{site.javalinversion}}</version>
</dependency>
~~~
Not familiar with Maven? Read our [Maven tutorial](/tutorials/maven-setup).
</div>

<div data-tab="2" markdown="1">
~~~java
implementation group: 'io.javalin.community.ssl', name: 'ssl-plugin', version: '{{site.javalinversion}}'
~~~
Not familiar with Gradle? Read our [Gradle tutorial](/tutorials/gradle-setup).
</div>

</div>

<style>
.bundle-hint p {
    margin-top: 8px;
    font-size: 14px;
}
</style>

Configure the plugin:

{% capture java %}
SslPlugin plugin = new SslPlugin(conf -> {
    conf.pemFromPath("/path/to/cert.pem", "/path/to/key.pem");
    // additional configuration options
});
{% endcapture %}
{% capture kotlin %}
val plugin = SslPlugin { conf ->
    conf.pemFromPath("/path/to/cert.pem", "/path/to/key.pem")
    // additional configuration options
}
{% endcapture %}
{% include macros/docsSnippet.html java=java kotlin=kotlin %}

And register the plugin with Javalin:

{% capture java %}
Javalin.create(javalinConfig -> {
    javalinConfig.plugins.register(plugin);
}).start();
{% endcapture %}
{% capture kotlin %}
Javalin.create { javalinConfig ->
    javalinConfig.plugins.register(plugin)
}.start()
{% endcapture %}
{% include macros/docsSnippet.html java=java kotlin=kotlin %}

As easy as that!

## Configuration options

### Connection options

Options such as the port and the host can be configured using the following variables (shown with their default values)

```java
host = null;                           // Host to bind to, by default it will bind to all interfaces.
insecure = true;                       // Toggle the default http (insecure) connector.
secure = true;                         // Toggle the default https (secure) connector.
http2 = true;                          //   HTTP/2 Support

insecurePort = 80;                     // Port to use on the http (insecure) connector.
securePort = 443;                      // Port to use on the SSL (secure) connector.
redirect = false;                      // Redirect all http requests to https.

sniHostCheck = true;                   // Enable SNI hostname verification.
tlsConfig = TLSConfig.INTERMEDIATE;    // Set the TLS configuration.

```
The `TLSConfig` enum provides a set of predefined configurations for the TLS protocol. The default configuration is `TLSConfig.INTERMEDIATE`, which is based on the latest Mozilla's guidelines. The following configurations are available:

```java
TLSConfig.OLD
TLSConfig.INTERMEDIATE
TLSConfig.MODERN
```
You can also create your own custom configuration by using the `TLSConfig` constructor.

### Key loading options

The plugin provides a set of methods to load the certificate and key from different sources. The following methods are available:

PEM certificate and key:

```java
pemFromPath("/path/to/cert.pem", "/path/to/key.pem");                   // load from paths.
pemFromPath("/path/to/cert.pem", "/path/to/key.pem", "keyPassword");    // load from paths with the given key password.
pemFromClasspath("certName.pem", "keyName.pem");                        // load from files in the classpath.
pemFromClasspath("certName.pem", "keyName.pem", "keyPassword");         // load from files in the classpath with the given key password.
pemFromInputStream(certInputStream, keyInputStream);                    // load from input streams.
pemFromInputStream(certInputStream, keyInputStream, "keyPassword");     // load from input streams with the given key password.
pemFromString(certString, keyString);                                   // load from strings.
pemFromString(certString, keyString, "keyPassword");                    // load from strings with the given key password.
```
PKCS#12/JKS keystores:

```java
keystoreFromPath("/path/to/keystore.jks", "keystorePassword");          // load the keystore from the given path
keystoreFromClasspath("keyStoreName.p12", "keystorePassword");          // load the keystore from the given path in the classpath.
keystoreFromInputStream(keystoreInputStream, "keystorePassword");       // load the keystore from the given input stream.
```
Custom key manager:

```java
keyManager(x509ExtendedKeyManager);                                     // load the identity from a custom key manager, see "Serving multiple certificates (SNI)".
```

Custom key manager (added in Javalin 7.3.0):

```java
keyManager(x509ExtendedKeyManager);                                      // load the identity from a custom key manager.
```

Each of these methods are mutually exclusive, so only one of them can be used at a time.

#### Multiple certificates (SNI)

To serve a different certificate for each host name, combine one key manager per certificate
and route each certificate alias to its host name, using the [Ayza](https://github.com/Hakky54/ayza)
library that the plugin already depends on:

{% capture java %}
X509ExtendedKeyManager keyManager = KeyManagerUtils.combine(List.of(
    KeyManagerUtils.createKeyManager(alphaKeyStore, password),
    KeyManagerUtils.createKeyManager(betaKeyStore, password)
));
KeyManagerUtils.addIdentityRoute(keyManager, "alpha", "https://alpha.example.com:443");
KeyManagerUtils.addIdentityRoute(keyManager, "beta", "https://beta.example.com:443");

SslPlugin plugin = new SslPlugin(conf -> conf.keyManager(keyManager));
{% endcapture %}
{% capture kotlin %}
val keyManager = KeyManagerUtils.combine(listOf(
    KeyManagerUtils.createKeyManager(alphaKeyStore, password),
    KeyManagerUtils.createKeyManager(betaKeyStore, password)
))
KeyManagerUtils.addIdentityRoute(keyManager, "alpha", "https://alpha.example.com:443")
KeyManagerUtils.addIdentityRoute(keyManager, "beta", "https://beta.example.com:443")

val plugin = SslPlugin { conf -> conf.keyManager(keyManager) }
{% endcapture %}
{% include macros/docsSnippet.html java=java kotlin=kotlin %}

Here `"alpha"` and `"beta"` are the certificate aliases in the key stores. Clients that send no SNI host name, or an unknown one, still get one of the certificates.

### Advanced configuration

Once the plugin is configured, there is a `SslPlugin#patch` method that can be used to patch the Jetty server. This method receives a `Server` as a parameter and adds the configured connectors to it. This method can be used to apply the SSL configuration to a server that is not created by Javalin.

There are also a set of fields that can be used to further configure the plugin:

```java
configConnectors(Consumer<ServerConnector>);   // Set a Consumer to configure the connectors
securityProvider = null;                       // Use a custom security provider
withTrustConfig(Consumer<TrustConfig>);        // Set the trust configuration, explained below. (by default all clients are trusted)
```

#### Serving multiple certificates (SNI)

The keystore and PEM loading methods load a single identity, so a keystore holding several certificates always serves
the same one, regardless of the hostname requested by the client.

To select the certificate based on the SNI hostname sent by the client, build a key manager with
[ayza](https://github.com/Hakky54/ayza) (already a dependency of the plugin), with one identity per certificate
and an identity route per hostname, and load it with `keyManager`:

```java
// One keystore per certificate. With PEM files, use
// KeyStoreUtils.createIdentityStore(PemUtils.loadPrivateKey(keyPath), password, "alpha", PemUtils.loadCertificate(certPath))
X509ExtendedKeyManager keyManager = KeyManagerUtils.combine(
    KeyManagerUtils.createKeyManager(KeyStoreUtils.loadKeyStore(Path.of("alpha.p12"), password), password),
    KeyManagerUtils.createKeyManager(KeyStoreUtils.loadKeyStore(Path.of("beta.p12"), password), password)
);
// Route each alias to its hostname(s), the port is required
KeyManagerUtils.addIdentityRoute(keyManager, "alpha", "https://alpha.example.com:443");
KeyManagerUtils.addIdentityRoute(keyManager, "beta", "https://beta.example.com:443");

new SslPlugin(ssl->{
    ssl.keyManager(keyManager);
});
```

Good to know:
 - Each certificate must be its own identity: a keystore with several aliases has to be split into one keystore per alias.
 - Certificates with different key types (e.g. RSA and EC) can be mixed.
 - If the client doesn't send a SNI hostname, or no route matches it, one of the certificates is served.
 - Wildcard hostnames (`*.example.com`) can't be routed, and hostnames are matched by substring: avoid routing both a domain and one of its subdomains (e.g. `example.com` and `api.example.com`).
 - When [hot reloading](#hot-reloading), pass a new key manager with `keyManager` in the reload configuration.

#### Trust Configuration

If you want to verify the client certificates (such as mTLS) you can set the trust configuration using the `TrustConfig` class.
In contrast to the identity configuration, you can load multiple certificates from different sources.

By adding a `TrustConfig` to the `SslPlugin` you will enable client certificate verification.
```java
new SslPlugin(ssl->{
    // Load our identity data
    ssl.pemFromPath("/path/to/cert.pem","/path/to/key.pem"); 

    // Load the client/CA certificate(s)
    ssl.withTrustConfig(trust->{
        trust.certificateFromPath("/path/to/clientCert.pem");
        trust.certificateFromClasspath("rootCA.pem");
    });
});
```

```java
// Certificate loading methods (PEM/DER/P7B)
certificateFromPath("path/to/certificate.pem");            // load a PEM/DER/P7B cert from the given path
certificateFromClasspath("certificateName.pem");           // load a PEM/DER/P7B cert from the given path in the classpath
certificateFromInputStream(inputStream);                   // load a PEM/DER/P7B cert from the given input stream
p7bCertificateFromString("p7b encoded certificate");       // load a P7B cert from the given string
pemFromString("pem encoded certificate");                  // load a PEM cert from the given string

// Trust store loading methods (JKS/PKCS12)
trustStoreFromPath("path/to/truststore.jks", "password");  // load a trust store from the given path
trustStoreFromClasspath("truststore.jks", "password");     // load a trust store from the given path in the classpath
trustStoreFromInputStream(inputStream, "password");        // load a trust store from the given input stream
```

#### Hot reloading

Certificate reloading is supported, if you want to replace the certificate you can simply call `SslPlugin.reload()` with the new configuration.

```java
// Create the plugin outside the Javalin config to hold a reference to reload it
SslPlugin sslPlugin = new SslPlugin(ssl->{
    ssl.pemFromPath("/path/to/cert.pem","/path/to/key.pem");
    ssl.insecurePort = 8080; // any other config you want to change
});

Javalin.create(config->{
    ...  // your Javalin config here
    config.plugins.register(sslPlugin);
});

// later on, when you want to replace the certificate
sslPlugin.reload(ssl->{
    // any options other than loading certificates/keys will be ignored.
    ssl.pemFromPath("/path/to/new/cert.pem","/path/to/new/key.pem");
    
    // you can also reload the trust configuration
    ssl.withTrustConfig(trust->{
        trust.certificateFromPath("/path/to/new/cert.pem");
    });
});
``` 

## Good to know

 - This plugin can be used to enable HTTP/2 without the need to use a certificate. To do so, just set the `secure` option to `false` and the `http2` option to `true`.

 - HTTP/3 is not supported yet, but it is planned to be added in the future. The IETF is still working on the final specification, so it is not prudent to implement it yet.

 - Jetty 11 ships with SNI verification enabled by default, if hostname spoofing is a not concern, you can disable it by setting the `sniHostCheck` option to `false`. This option is enabled by default for security reasons, but it can be disabled if you are using a reverse proxy that handles the hostname verification. Jetty might respond with an `HTTP ERROR 400 Invalid SNI` if the hostname verification fails.

 - `sniHostCheck` only verifies that the `Host` header of a request matches the served certificate, it doesn't choose which certificate is served. To serve multiple certificates by SNI, see [Serving multiple certificates (SNI)](#serving-multiple-certificates-sni). The `jetty.sslContext.sniRequired` property belongs to the Jetty distribution's configuration files and isn't read by embedded Jetty, so it has no effect in Javalin.

- mTLS (Mutual TLS) is supported, just add a `TrustConfig` to the `SslPlugin` to enable client certificate verification. See the [Advanced Configuration](#advanced-configuration) section for more information.
