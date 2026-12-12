export interface Fingerprint {
  id: string;
  service: string;
  /** CNAME suffixes that belong to this provider. */
  cnames: string[];
  /** Lowercase response-body snippets that indicate an unclaimed resource. */
  http: string[];
  docs: string;
}

/**
 * A deliberately conservative fingerprint set. A match is a signal for manual
 * verification, not proof of exploitability — providers change their error
 * pages over time.
 *
 * Data inspired by the community-maintained `can-i-take-over-xyz` project.
 */
export const FINGERPRINTS: Fingerprint[] = [
  {
    id: "github-pages",
    service: "GitHub Pages",
    cnames: ["github.io"],
    http: [
      "there isn't a github pages site here",
      "for root urls (like http://example.com/) you must provide an index.html file",
    ],
    docs: "https://docs.github.com/pages",
  },
  {
    id: "heroku",
    service: "Heroku",
    cnames: ["herokuapp.com", "herokussl.com"],
    http: ["no such app", "heroku | no such app"],
    docs: "https://devcenter.heroku.com",
  },
  {
    id: "aws-s3",
    service: "AWS S3",
    cnames: [
      "s3.amazonaws.com",
      "s3-website",
      "s3.dualstack",
      "s3.us-",
      "s3.eu-",
      "s3.ap-",
    ],
    http: ["nosuchbucket", "the specified bucket does not exist"],
    docs: "https://docs.aws.amazon.com/s3",
  },
  {
    id: "azure",
    service: "Azure",
    cnames: [
      "cloudapp.net",
      "cloudapp.azure.com",
      "azurewebsites.net",
      "blob.core.windows.net",
      "azureedge.net",
    ],
    http: [
      "404 web site not found",
      "the resource you are looking for has been removed",
      "this web app is stopped",
    ],
    docs: "https://learn.microsoft.com/azure",
  },
  {
    id: "shopify",
    service: "Shopify",
    cnames: ["myshopify.com"],
    http: ["sorry, this shop is currently unavailable"],
    docs: "https://help.shopify.com",
  },
  {
    id: "fastly",
    service: "Fastly",
    cnames: ["fastly.net", "fastlylb.net"],
    http: ["fastly error: unknown domain"],
    docs: "https://docs.fastly.com",
  },
  {
    id: "netlify",
    service: "Netlify",
    cnames: ["netlify.app", "netlify.com"],
    http: ["not found - request id"],
    docs: "https://docs.netlify.com",
  },
  {
    id: "vercel",
    service: "Vercel",
    cnames: ["vercel.app", "now.sh"],
    http: ["deployment_not_found", "the deployment could not be found"],
    docs: "https://vercel.com/docs",
  },
  {
    id: "zendesk",
    service: "Zendesk",
    cnames: ["zendesk.com"],
    http: ["help center closed"],
    docs: "https://support.zendesk.com",
  },
  {
    id: "bitbucket",
    service: "Bitbucket",
    cnames: ["bitbucket.io"],
    http: ["repository not found"],
    docs: "https://support.atlassian.com/bitbucket",
  },
  {
    id: "surge",
    service: "Surge.sh",
    cnames: ["surge.sh"],
    http: ["project not found"],
    docs: "https://surge.sh/help",
  },
  {
    id: "tumblr",
    service: "Tumblr",
    cnames: ["domains.tumblr.com"],
    http: [
      "there's nothing here",
      "whatever you were looking for doesn't currently exist",
    ],
    docs: "https://help.tumblr.com",
  },
  {
    id: "pantheon",
    service: "Pantheon",
    cnames: ["pantheonsite.io"],
    http: ["the site you were looking for couldn't be found"],
    docs: "https://docs.pantheon.io",
  },
  {
    id: "readme",
    service: "ReadMe",
    cnames: ["readme.io"],
    http: ["the requested page could not be found"],
    docs: "https://docs.readme.com",
  },
  {
    id: "helpscout",
    service: "Help Scout",
    cnames: ["helpscoutdocs.com"],
    http: ["no settings were found for this company"],
    docs: "https://docs.helpscout.com",
  },
  {
    id: "intercom",
    service: "Intercom",
    cnames: ["custom.intercom.help"],
    http: ["this page is reserved for artistic purposes"],
    docs: "https://developers.intercom.com",
  },
  {
    id: "kinsta",
    service: "Kinsta",
    cnames: ["kinsta.cloud"],
    http: ["no site for domain"],
    docs: "https://kinsta.com/docs",
  },
  {
    id: "youtrack",
    service: "YouTrack Cloud",
    cnames: ["youtrack.cloud"],
    http: ["is not a registered incloud youtrack"],
    docs: "https://www.jetbrains.com/help/youtrack",
  },
  {
    id: "tilda",
    service: "Tilda",
    cnames: ["tilda.ws"],
    http: ["please renew your subscription"],
    docs: "https://help.tilda.cc",
  },
];
