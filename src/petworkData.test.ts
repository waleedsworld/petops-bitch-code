import { describe, expect, it } from "vitest";
import {
  getCompanyBySlug,
  getCompanyEmployees,
  getFeedPosts,
  getPostsByAuthor,
  getProfileBySlug,
  getRecommendationsForProfile,
  petworkCompanies,
  petworkPosts,
  seniorEmployees,
  teamProfileExtensions,
  type CompanySlug,
  type TeamSlug,
} from "./petworkData";

const teamSlugs: TeamSlug[] = ["mochi", "waffles", "pixel", "bean", "nori", "luna"];
const companySlugs: CompanySlug[] = [
  "fetchworks",
  "pawstack",
  "snoutly",
  "kennelcloud",
  "barklane",
  "treatgrid",
];

describe("getCompanyBySlug", () => {
  it("returns the matching company", () => {
    const company = getCompanyBySlug("fetchworks");
    expect(company).toBeDefined();
    expect(company?.name).toBe("FetchWorks");
  });

  it("resolves every known company slug", () => {
    for (const slug of companySlugs) {
      expect(getCompanyBySlug(slug)?.slug).toBe(slug);
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(getCompanyBySlug("nope" as CompanySlug)).toBeUndefined();
  });
});

describe("getProfileBySlug", () => {
  it("returns the matching profile", () => {
    const profile = getProfileBySlug("mochi");
    expect(profile?.name).toBe("Mochi Biscuit");
    expect(profile?.companySlug).toBe("fetchworks");
  });

  it("resolves every known team slug", () => {
    for (const slug of teamSlugs) {
      expect(getProfileBySlug(slug)?.slug).toBe(slug);
    }
  });

  it("returns undefined for an unknown slug", () => {
    expect(getProfileBySlug("rex" as TeamSlug)).toBeUndefined();
  });
});

describe("getCompanyEmployees", () => {
  it("returns only profiles that belong to the company", () => {
    const employees = getCompanyEmployees("fetchworks");
    expect(employees.length).toBeGreaterThan(0);
    for (const employee of employees) {
      expect(employee.companySlug).toBe("fetchworks");
    }
  });

  it("covers every profile exactly once across all companies", () => {
    const total = companySlugs.reduce(
      (sum, slug) => sum + getCompanyEmployees(slug).length,
      0,
    );
    expect(total).toBe(teamProfileExtensions.length);
  });

  it("returns an empty array for a company with no employees", () => {
    expect(getCompanyEmployees("ghost-co" as CompanySlug)).toEqual([]);
  });
});

describe("getPostsByAuthor", () => {
  it("returns only posts written by the given author", () => {
    const posts = getPostsByAuthor("mochi");
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.authorSlug).toBe("mochi");
    }
  });

  it("partitions every post across the known authors", () => {
    const total = teamSlugs.reduce(
      (sum, slug) => sum + getPostsByAuthor(slug).length,
      0,
    );
    expect(total).toBe(petworkPosts.length);
  });
});

describe("getFeedPosts", () => {
  it("returns all posts", () => {
    expect(getFeedPosts()).toHaveLength(petworkPosts.length);
  });

  it("sorts posts newest-first by createdAt", () => {
    const feed = getFeedPosts();
    for (let i = 1; i < feed.length; i += 1) {
      expect(Date.parse(feed[i - 1].createdAt)).toBeGreaterThanOrEqual(
        Date.parse(feed[i].createdAt),
      );
    }
  });

  it("does not mutate the underlying posts array", () => {
    const before = petworkPosts.map((post) => post.id);
    getFeedPosts();
    expect(petworkPosts.map((post) => post.id)).toEqual(before);
  });
});

describe("getRecommendationsForProfile", () => {
  it("returns the recommendations declared on a profile", () => {
    const recs = getRecommendationsForProfile("mochi");
    expect(recs).toEqual(getProfileBySlug("mochi")?.recommendations);
    expect(recs.length).toBeGreaterThan(0);
  });

  it("returns an empty array for an unknown profile", () => {
    expect(getRecommendationsForProfile("rex" as TeamSlug)).toEqual([]);
  });
});

describe("data integrity", () => {
  it("exposes seniorEmployees as an alias of teamProfileExtensions", () => {
    expect(seniorEmployees).toBe(teamProfileExtensions);
  });

  it("has unique company slugs", () => {
    const slugs = petworkCompanies.map((company) => company.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has unique profile slugs", () => {
    const slugs = teamProfileExtensions.map((profile) => profile.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has unique post ids", () => {
    const ids = petworkPosts.map((post) => post.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has unique comment ids across every post", () => {
    const ids = petworkPosts.flatMap((post) => post.comments.map((c) => c.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("references only real companies from each profile", () => {
    const known = new Set(petworkCompanies.map((company) => company.slug));
    for (const profile of teamProfileExtensions) {
      expect(known.has(profile.companySlug)).toBe(true);
    }
  });

  it("references only real companies from experience entries", () => {
    const known = new Set(petworkCompanies.map((company) => company.slug));
    for (const profile of teamProfileExtensions) {
      for (const role of profile.experience) {
        expect(known.has(role.companySlug)).toBe(true);
      }
    }
  });

  it("references only real team members as post and comment authors", () => {
    const known = new Set(teamProfileExtensions.map((profile) => profile.slug));
    for (const post of petworkPosts) {
      expect(known.has(post.authorSlug)).toBe(true);
      for (const comment of post.comments) {
        expect(known.has(comment.authorSlug)).toBe(true);
      }
    }
  });

  it("references only real team members in recommendations", () => {
    const known = new Set(teamProfileExtensions.map((profile) => profile.slug));
    for (const profile of teamProfileExtensions) {
      for (const rec of profile.recommendations) {
        expect(known.has(rec.fromSlug)).toBe(true);
      }
    }
  });

  it("keeps reaction and endorsement counts non-negative", () => {
    for (const post of petworkPosts) {
      expect(post.reactions).toBeGreaterThanOrEqual(0);
      for (const comment of post.comments) {
        expect(comment.reactions).toBeGreaterThanOrEqual(0);
      }
    }
    for (const profile of teamProfileExtensions) {
      for (const skill of profile.skills) {
        expect(skill.endorsements).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
