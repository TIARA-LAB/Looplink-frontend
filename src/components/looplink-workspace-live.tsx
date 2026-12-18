"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  asItems,
  authApi,
  collectionsApi,
  complianceApi,
  financeApi,
  materialsApi,
  marketplaceApi,
  organizationsApi,
  reportsApi,
  traceabilityApi,
  tradingApi,
  type Batch,
  type BuyerRequirement,
  type Collection,
  type Facility,
  type Listing,
  type MaterialType,
  type Offer,
  type Organization,
  type OrganizationMember,
  type ReportSummary,
  type Transaction,
} from "@/services/looplinkService";
import { useAuthStore } from "@/store/auth";
import { buildSearchDictionary, correctSearchQuery, matchesFuzzyText } from "@/lib/fuzzySearch";
import { buildQrMatrix } from "@/lib/qrMatrix";
import { calculateIndicativeValuation, toKg } from "@/lib/materialValuation";

type Page =
  | "Overview"
  | "Marketplace"
  | "My Listings"
  | "Buyer Requirements"
  | "Offers"
  | "Transactions"
  | "Collections"
  | "Traceability"
  | "Finance"
  | "Facilities"
  | "Team"
  | "Company Profile"
  | "Reports"
  | "Settings";

type Modal =
  | "listing"
  | "requirement"
  | "facility"
  | "batch"
  | "collection"
  | "member"
  | "offer"
  | "counter"
  | "verifyWeight"
  | "dispute"
  | "buy"
  | "passport"
  | "dispatch"
  | "payment"
  | "permit"
  | null;

type ThemeMode = "light" | "dark";

const navigation: { label: Page; icon: string }[] = [
  { label: "Overview", icon: "⌂" },
  { label: "Marketplace", icon: "▦" },
  { label: "My Listings", icon: "□" },
  { label: "Buyer Requirements", icon: "◎" },
  { label: "Offers", icon: "◇" },
  { label: "Transactions", icon: "⇄" },
  { label: "Collections", icon: "▱" },
  { label: "Traceability", icon: "⌘" },
  { label: "Finance", icon: "₦" },
  { label: "Facilities", icon: "▤" },
  { label: "Team", icon: "♧" },
  { label: "Company Profile", icon: "◈" },
  { label: "Reports", icon: "▥" },
  { label: "Settings", icon: "⚙" },
];

const FALLBACK_COLLECTION_MATERIALS: MaterialType[] = [
  {
    id: "fallback-pet",
    name: "PET (Polyethylene Terephthalate)",
    defaultUnit: "KG",
    eligibility: "ENABLED",
    category: { id: "cat-plastics", name: "Plastics" },
    grades: [
      { id: "fallback-pet-a", name: "Grade A — Clear Hot-Washed Flakes" },
      { id: "fallback-pet-b", name: "Grade B — Baled Clear Bottles" },
      { id: "fallback-pet-c", name: "Grade C — Mixed Color Bottles" },
    ],
  },
  {
    id: "fallback-hdpe",
    name: "HDPE (High-Density Polyethylene)",
    defaultUnit: "KG",
    eligibility: "ENABLED",
    category: { id: "cat-plastics", name: "Plastics" },
    grades: [
      { id: "fallback-hdpe-nat", name: "Grade A — Natural Blow-Molding" },
      { id: "fallback-hdpe-mix", name: "Grade B — Mixed Color Rigid" },
    ],
  },
  {
    id: "fallback-alu",
    name: "Aluminum Scrap",
    defaultUnit: "KG",
    eligibility: "ENABLED",
    category: { id: "cat-metals", name: "Metals" },
    grades: [
      { id: "fallback-alu-ubc", name: "UBC — Used Beverage Cans" },
      { id: "fallback-alu-6063", name: "6063 Extrusion Scrap" },
    ],
  },
  {
    id: "fallback-occ",
    name: "OCC (Corrugated Cardboard)",
    defaultUnit: "TONNE",
    eligibility: "ENABLED",
    category: { id: "cat-paper", name: "Paper & Cardboard" },
    grades: [
      { id: "fallback-occ-11", name: "OCC Grade 11 — Clean Dry" },
      { id: "fallback-occ-12", name: "OCC Grade 12 — Double Sorted" },
    ],
  },
  {
    id: "fallback-glass",
    name: "Container Glass Cullet",
    defaultUnit: "TONNE",
    eligibility: "ENABLED",
    category: { id: "cat-glass", name: "Glass" },
    grades: [
      { id: "fallback-gls-clr", name: "Flint (Clear) Grade A" },
      { id: "fallback-gls-amb", name: "Amber / Brown Glass" },
    ],
  },
];

function items<T>(value: T[] | { data?: T[]; items?: T[] } | null | undefined): T[] {
  return asItems(value as Parameters<typeof asItems<T>>[0]);
}

function money(value: number | string | null | undefined, currency = "NGN") {
  return currency + " " + Number(value ?? 0).toLocaleString("en-NG");
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={"ll-panel " + className}>{children}</section>;
}

function Pill({ children }: { children: ReactNode }) {
  return <span className="ll-pill">{children}</span>;
}

function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="ll-empty">
      <span>◌</span>
      <strong>{title}</strong>
      <p>{detail}</p>
    </div>
  );
}

function ModalShell({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  return (
    <div className="ll-overlay" onMouseDown={close}>
      <section className="ll-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <header>
          <div>
            <small>LOOPLINK WORKSPACE</small>
            <h2>{title}</h2>
          </div>
          <button type="button" className="ll-icon-btn" onClick={close} aria-label="Close modal">
            ×
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

export default function LoopLinkWorkspace({ initialPage = "Overview" }: { initialPage?: Page }) {
  const router = useRouter();
  const { user, tokens, organizations, organizationId, setUser, setOrganization: setActiveOrgId, clearAuth } = useAuthStore();
  const [page, setPage] = useState<Page>(initialPage);
  const [pageHistory, setPageHistory] = useState<Page[]>([]);
  const [searchResultsOpen, setSearchResultsOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [modal, setModal] = useState<Modal>(null);
  const [selectedMaterialTypeId, setSelectedMaterialTypeId] = useState("");
  const [selectedListing, setSelectedListing] = useState<Listing | BuyerRequirement | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [valMaterial, setValMaterial] = useState("PET (Polyethylene Terephthalate)");
  const [valGrade, setValGrade] = useState("Grade A — Clear Hot-Washed Flakes");
  const [valQty, setValQty] = useState(500);
  const [valUnit, setValUnit] = useState("KG");
  const [listings, setListings] = useState<Listing[]>([]);
  const [requirements, setRequirements] = useState<BuyerRequirement[]>([]);
  const [materialTypes, setMaterialTypes] = useState<MaterialType[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [disputes, setDisputes] = useState<Array<Record<string, unknown>>>([]);
  const [verifications, setVerifications] = useState<Array<{ id?: string; verificationType?: string; status?: string; createdAt?: string }>>([]);
  const [payments, setPayments] = useState<Array<{ id: string; transactionId?: string; amount?: number; currency?: string; status?: string; method?: string; createdAt?: string }>>([]);
  const [settlements, setSettlements] = useState<Array<{ id: string; amount?: number; currency?: string; status?: string; createdAt?: string }>>([]);
  const [reportSummary, setReportSummary] = useState<ReportSummary | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeOrganizationId = organizationId ?? organizations[0]?.id ?? null;

  // Theme initialization & persistence
  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("looplink-theme") : null;
    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial: ThemeMode = saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  function toggleTheme(next?: ThemeMode) {
    const resolved: ThemeMode = next ?? (theme === "light" ? "dark" : "light");
    setTheme(resolved);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("looplink-theme", resolved);
    }
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.classList.toggle("dark", resolved === "dark");
  }

  // Browser back/forward integration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = (event: PopStateEvent) => {
      const targetPage = event.state?.page as Page | undefined;
      if (targetPage) {
        setPage(targetPage);
        setSearchResultsOpen(false);
        setModal(null);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const catalogMaterials = materialTypes.length ? materialTypes : FALLBACK_COLLECTION_MATERIALS;

  // Build dynamic search dictionary for spell correction
  const searchDictionary = useMemo(() => {
    const corpus: string[] = [];
    for (const m of catalogMaterials) {
      corpus.push(m.name, String(m.category?.name ?? ""));
      for (const g of m.grades ?? []) corpus.push(g.name);
    }
    for (const l of listings) {
      corpus.push(l.title, l.description ?? "", l.materialType?.name ?? "", l.materialGrade?.name ?? "", l.organization?.name ?? "", l.facility?.city ?? "");
    }
    for (const r of requirements) {
      corpus.push(r.title, r.description ?? "", r.materialType?.name ?? "", r.location ?? "", r.organization?.name ?? "");
    }
    for (const c of collections) {
      const pickup = c.pickupAddress as { city?: string } | undefined;
      corpus.push(c.status, c.materialType?.name ?? "", c.materialGrade?.name ?? "", String(pickup?.city ?? ""));
    }
    for (const b of batches) {
      corpus.push(b.batchNumber, b.status, b.materialType?.name ?? "");
    }
    for (const f of facilities) {
      corpus.push(f.name, f.city ?? "", f.state ?? "", f.address ?? "");
    }
    for (const t of transactions) {
      corpus.push(t.reference, t.status);
    }
    if (organization?.name) corpus.push(organization.name, organization.description ?? "");
    return buildSearchDictionary(corpus);
  }, [catalogMaterials, listings, requirements, collections, batches, facilities, transactions, organization]);

  const searchCorrection = useMemo(
    () => correctSearchQuery(search, searchDictionary),
    [search, searchDictionary]
  );

  const effectiveSearch = searchCorrection.correctedQuery;

  const visibleListings = useMemo(
    () =>
      listings.filter((item) => {
        const mine = page !== "My Listings" || item.organization?.id === activeOrganizationId;
        const text = [
          item.title,
          item.description,
          item.materialType?.name,
          item.materialGrade?.name,
          item.organization?.name,
          item.facility?.city,
          item.status,
        ]
          .filter(Boolean)
          .join(" ");
        return mine && matchesFuzzyText(text, search, effectiveSearch);
      }),
    [listings, page, activeOrganizationId, search, effectiveSearch]
  );

  const globalSearchResults = useMemo(() => {
    if (!effectiveSearch) return null;
    const match = (parts: Array<string | number | null | undefined>) =>
      matchesFuzzyText(parts.filter(Boolean).join(" "), search, effectiveSearch);

    return {
      listings: listings.filter((l) =>
        match([l.title, l.description, l.materialType?.name, l.materialGrade?.name, l.organization?.name, l.facility?.city, l.status])
      ),
      materials: catalogMaterials.filter((m) =>
        match([m.name, String(m.category?.name ?? ""), String(m.defaultUnit ?? ""), ...(m.grades ?? []).map((g) => g.name)])
      ),
      requirements: requirements.filter((r) =>
        match([r.title, r.description, r.materialType?.name, r.location, r.organization?.name])
      ),
      collections: collections.filter((c) => {
        const pickup = c.pickupAddress as { city?: string; state?: string } | undefined;
        return match([c.id, c.status, c.materialType?.name, c.materialGrade?.name, String(pickup?.city ?? ""), String(pickup?.state ?? "")]);
      }),
      transactions: transactions.filter((t) => match([t.reference, t.status, t.unit])),
      offers: offers.filter((o) => {
        const rel = o as Offer & { listing?: { title?: string }; requirement?: { title?: string } };
        return match([o.status, String(rel.listing?.title ?? ""), String(rel.requirement?.title ?? ""), o.unit]);
      }),
      batches: batches.filter((b) => match([b.batchNumber, b.status, b.materialType?.name])),
      facilities: facilities.filter((f) => match([f.name, f.address, f.city, f.state])),
      members: members.filter((m) => match([m.user?.firstName, m.user?.lastName, m.user?.email, m.role])),
    };
  }, [effectiveSearch, search, listings, catalogMaterials, requirements, collections, transactions, offers, batches, facilities, members]);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4200);
  }

  function changePage(next: Page) {
    if (next !== page) {
      setPageHistory((prev) => [...prev.slice(-19), page]);
      if (typeof window !== "undefined") {
        window.history.pushState({ page: next }, "");
      }
    }
    setPage(next);
    setSearchResultsOpen(false);
    setModal(null);
  }

  function goBack() {
    if (searchResultsOpen) {
      setSearchResultsOpen(false);
      return;
    }
    if (pageHistory.length > 0) {
      const prev = pageHistory[pageHistory.length - 1];
      setPageHistory((h) => h.slice(0, -1));
      setPage(prev);
      setModal(null);
    } else if (page !== "Overview") {
      setPage("Overview");
      setModal(null);
    }
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!search.trim()) {
      setSearchResultsOpen(false);
      return;
    }
    setSearchResultsOpen(true);
  }

  async function loadWorkspace() {
    setLoading(true);
    setError("");
    try {
      const [
        profile,
        typeData,
        listingData,
        requirementData,
        offerData,
        transactionData,
        batchData,
        disputeData,
        summaryData,
        paymentData,
        settlementData,
      ] = await Promise.all([
        authApi.me(),
        materialsApi.types().catch(() => []),
        marketplaceApi.listings({ page: 1, limit: 100, status: "PUBLISHED" }),
        marketplaceApi.requirements({ page: 1, limit: 100, status: "ACTIVE" }),
        tradingApi.offers(1, 100).catch(() => []),
        tradingApi.transactions(1, 100),
        traceabilityApi.batches(activeOrganizationId ?? undefined, 1, 100),
        complianceApi.disputes().catch(() => []),
        reportsApi.summary().catch(() => null),
        financeApi.payments().catch(() => []),
        financeApi.settlements().catch(() => []),
      ]);
      setUser(profile);
      const typeList = await Promise.all(
        typeData.map(async (type) => ({
          ...type,
          grades: type.grades?.length ? type.grades : await materialsApi.grades(type.id).catch(() => []),
        }))
      );
      setMaterialTypes(typeList);
      const listingList = items(listingData);
      const transactionList = items(transactionData);
      setListings(listingList);
      setRequirements(items(requirementData));
      setOffers(items(offerData as Offer[]));
      setTransactions(transactionList);
      setBatches(items(batchData));
      setDisputes(items(disputeData as Array<Record<string, unknown>>));
      setReportSummary(summaryData);
      setPayments(items(paymentData as Array<{ id: string; transactionId?: string; amount?: number; currency?: string; status?: string; method?: string; createdAt?: string }>));
      setSettlements(items(settlementData as Array<{ id: string; amount?: number; currency?: string; status?: string; createdAt?: string }>));
      const collectionLists = await Promise.all(
        transactionList.map((tx) => collectionsApi.list({ transactionId: tx.id, page: 1, limit: 100 }).catch(() => []))
      );
      setCollections(collectionLists.flatMap((list) => items(list as Collection[])));
      if (activeOrganizationId) {
        const [org, facilityList, memberList, verificationList] = await Promise.all([
          organizationsApi.get(activeOrganizationId).catch(() => null),
          organizationsApi.facilities(activeOrganizationId).catch(() => []),
          organizationsApi.members(activeOrganizationId).catch(() => []),
          complianceApi.verifications(activeOrganizationId).catch(() => []),
        ]);
        setOrganization(org);
        setLogoPreview(org?.logoUrl ?? "");
        setFacilities(facilityList);
        setMembers(memberList);
        setVerifications(items(verificationList as Array<{ status?: string }>));
      } else {
        setOrganization(null);
        setLogoPreview("");
        setFacilities([]);
        setMembers([]);
        setVerifications([]);
      }
      if (!organizationId && organizations[0]?.id) setActiveOrgId(organizations[0].id);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load your workspace.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user || !tokens?.accessToken) {
      router.replace("/login");
      return;
    }
    void loadWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, tokens?.accessToken, activeOrganizationId]);

  function openModal(nextModal: Modal) {
    setSelectedMaterialTypeId("");
    setModal(nextModal);
  }

  async function handleLogoFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      flash("Please select an image file (PNG, JPG, WEBP, or SVG).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      flash("Logo image must be smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (dataUrl) {
        setLogoPreview(dataUrl);
        flash("Logo ready. Click Save profile to persist changes.");
      }
    };
    reader.readAsDataURL(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      if (modal === "listing") {
        await marketplaceApi.createListing({
          materialTypeId: String(form.get("materialTypeId")),
          materialGradeId: String(form.get("materialGradeId") || "") || undefined,
          facilityId: String(form.get("facilityId") || "") || undefined,
          title: String(form.get("title")),
          description: String(form.get("description") || ""),
          mode: String(form.get("mode")) as "FIXED_PRICE" | "NEGOTIABLE" | "FREE",
          quantity: Number(form.get("quantity")),
          unit: String(form.get("unit")),
          askingPrice: form.get("askingPrice") ? Number(form.get("askingPrice")) : undefined,
          currency: "NGN",
        });
        flash("Material listing published.");
      } else if (modal === "requirement") {
        await marketplaceApi.createRequirement({
          materialTypeId: String(form.get("materialTypeId")),
          materialGradeId: String(form.get("materialGradeId") || "") || undefined,
          minQuantity: Number(form.get("minQuantity")) || undefined,
          maxQuantity: Number(form.get("maxQuantity")) || undefined,
          minPrice: Number(form.get("minPrice")) || undefined,
          maxPrice: Number(form.get("maxPrice")) || undefined,
          unit: String(form.get("unit")),
          currency: "NGN",
          location: String(form.get("location") || ""),
          description: String(form.get("description") || ""),
        });
        flash("Buyer requirement published.");
      } else if (modal === "facility" && activeOrganizationId) {
        await organizationsApi.createFacility(activeOrganizationId, {
          name: String(form.get("name")),
          address: String(form.get("address")),
          city: String(form.get("city")),
          state: String(form.get("state")),
        });
        flash("Facility created.");
      } else if (modal === "batch") {
        await traceabilityApi.createBatch({
          materialTypeId: String(form.get("materialTypeId")),
          materialGradeId: String(form.get("materialGradeId") || "") || undefined,
          batchNumber: String(form.get("batchNumber")),
          quantity: Number(form.get("quantity")),
          unit: String(form.get("unit")),
        });
        flash("Traceability batch registered.");
      } else if (modal === "collection" && selectedTransaction) {
        const pickupAddress = {
          street: String(form.get("pickupStreet")),
          city: String(form.get("pickupCity")),
          state: String(form.get("pickupState")),
          country: "Nigeria",
        };
        const deliveryAddress = {
          street: String(form.get("deliveryStreet") || ""),
          city: String(form.get("deliveryCity") || ""),
          state: String(form.get("deliveryState") || ""),
          country: "Nigeria",
        };
        const scheduledAt = String(form.get("scheduledAt") || "");
        const matType = String(form.get("materialTypeId") || "") || undefined;
        const matGrade = String(form.get("materialGradeId") || "") || undefined;
        await collectionsApi.create({
          transactionId: selectedTransaction.id,
          pickupAddress,
          deliveryAddress,
          estimatedQuantity: Number(form.get("quantity")),
          unit: selectedTransaction.unit,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
          ...(matType && !matType.startsWith("fallback-") ? { materialTypeId: matType } : {}),
          ...(matGrade && !matGrade.startsWith("fallback-") ? { materialGradeId: matGrade } : {}),
        });
        flash("Collection request created.");
      } else if (modal === "member" && activeOrganizationId) {
        await organizationsApi.inviteMember(activeOrganizationId, {
          userId: String(form.get("userId")),
          role: String(form.get("role")),
        });
        flash("Organisation member added.");
      } else if (modal === "counter" && selectedOffer) {
        await tradingApi.counterOffer(selectedOffer.id, {
          quantity: Number(form.get("quantity")),
          unit: selectedOffer.unit,
          price: Number(form.get("price")),
          currency: selectedOffer.currency || "NGN",
          message: String(form.get("message") || "") || undefined,
        });
        flash("Counter offer submitted.");
      } else if (modal === "verifyWeight") {
        await collectionsApi.verifyWeight({
          batchId: String(form.get("batchId")),
          verifiedQuantity: Number(form.get("verifiedQuantity")),
          unit: String(form.get("unit")),
          weighingLocation: String(form.get("weighingLocation") || "") || undefined,
          scaleReference: String(form.get("scaleReference") || "") || undefined,
        });
        flash("Scale weight verified and recorded.");
      } else if (modal === "dispute" && selectedTransaction) {
        await complianceApi.createDispute({
          transactionId: selectedTransaction.id,
          disputeType: String(form.get("disputeType")),
          reason: String(form.get("reason")),
        });
        flash("Dispute submitted for compliance review.");
      } else if (modal === "dispatch" && selectedCollection) {
        const scheduledAt = String(form.get("scheduledAt") || "");
        await collectionsApi.createTransportJob({
          collectionRequestId: selectedCollection.id,
          vehicleIdentifier: String(form.get("vehicleIdentifier")),
          driverName: String(form.get("driverName") || "") || undefined,
          driverPhone: String(form.get("driverPhone") || "") || undefined,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        });
        flash("Vehicle and driver dispatched for collection.");
      } else if (modal === "payment") {
        await financeApi.createPayment({
          transactionId: String(form.get("transactionId")),
          amount: Number(form.get("amount")),
          currency: "NGN",
          method: String(form.get("method") || "BANK_TRANSFER"),
        });
        flash("Payment recorded in ledger.");
      } else if (modal === "permit" && activeOrganizationId) {
        await complianceApi.createVerification({
          organizationId: activeOrganizationId,
          verificationType: String(form.get("verificationType")),
          status: "PENDING",
        });
        flash("Compliance permit / certification submitted for verification.");
      } else if ((modal === "offer" || modal === "buy") && selectedListing) {
        const quantity = Number(form.get("quantity"));
        if (modal === "buy") {
          if (!("title" in selectedListing) || !("askingPrice" in selectedListing)) {
            throw new Error("Direct purchase is available for a material listing only.");
          }
          await tradingApi.directPurchase({
            listingId: selectedListing.id,
            quantity,
            fulfillmentMode: "PLATFORM_COORDINATED",
          });
          flash("Purchase completed and transaction created.");
        } else {
          const isRequirement = "minQuantity" in selectedListing;
          await tradingApi.submitOffer({
            ...(isRequirement ? { requirementId: selectedListing.id } : { listingId: selectedListing.id }),
            quantity,
            unit: selectedListing.unit,
            price: Number(form.get("price")),
            currency: "NGN",
          });
          flash("Offer submitted.");
        }
      }
      setModal(null);
      await loadWorkspace();
    } catch (reason) {
      flash(reason instanceof Error ? reason.message : "The action could not be completed.");
    }
  }

  async function saveCompanyProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOrganizationId) return;
    const form = new FormData(event.currentTarget);
    setSavingProfile(true);
    try {
      const updated = await organizationsApi.update(activeOrganizationId, {
        name: String(form.get("name")),
        type: String(form.get("type")),
        description: String(form.get("description") || ""),
        email: String(form.get("email") || ""),
        phone: String(form.get("phone") || ""),
        website: String(form.get("website") || ""),
        logoUrl: logoPreview || "",
      });
      setOrganization(updated);
      flash("Company profile and logo saved.");
      await loadWorkspace();
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not update company profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function signOut() {
    try {
      await authApi.logout(tokens?.refreshToken);
    } catch {
      /* clear the local session regardless */
    }
    clearAuth();
    router.replace("/login");
  }

  const title = searchResultsOpen ? "Search Results" : page === "Overview" ? "Good morning" : page;
  const activeMembership = organizations.find((item) => item.id === activeOrganizationId);
  const canGoBack = searchResultsOpen || page !== "Overview" || pageHistory.length > 0;
  const availableGrades = useMemo(() => {
    if (!selectedMaterialTypeId) {
      return catalogMaterials.flatMap((type) =>
        (type.grades ?? []).map((grade) => ({ ...grade, typeName: type.name }))
      );
    }
    const found = catalogMaterials.find((t) => t.id === selectedMaterialTypeId);
    return (found?.grades ?? []).map((grade) => ({ ...grade, typeName: found?.name ?? "" }));
  }, [catalogMaterials, selectedMaterialTypeId]);

  const totalSearchMatches = globalSearchResults
    ? Object.values(globalSearchResults).reduce((sum, list) => sum + list.length, 0)
    : 0;

  const smartMatches = useMemo(() => {
    const myTypeIds = new Set(
      listings.filter((l) => l.organization?.id === activeOrganizationId).map((l) => l.materialTypeId)
    );
    return requirements.filter((r) => myTypeIds.has(r.materialTypeId));
  }, [listings, requirements, activeOrganizationId]);

  const valuationResult = useMemo(
    () => calculateIndicativeValuation(valMaterial, valQty, valUnit, valGrade),
    [valMaterial, valQty, valUnit, valGrade]
  );

  const esgMetrics = useMemo(() => {
    const collectedKg = collections.reduce((sum, c) => sum + toKg(Number(c.estimatedQuantity ?? 0), c.unit), 0);
    const batchKg = batches.reduce((sum, b) => sum + toKg(Number(b.quantity ?? 0), b.unit), 0);
    const recoveredKg = transactions.reduce((sum, t) => sum + toKg(Number(t.agreedQuantity ?? 0), t.unit), 0);
    const co2eSavedKg = batches.reduce((sum, b) => {
      const val = calculateIndicativeValuation(b.materialType?.name ?? "general", Number(b.quantity ?? 0), b.unit);
      return sum + val.co2eSavedKg;
    }, 0);
    return {
      collectedKg: Math.round(collectedKg),
      batchKg: Math.round(batchKg),
      recoveredKg: Math.round(recoveredKg),
      co2eSavedKg: Math.round(co2eSavedKg * 10) / 10,
    };
  }, [collections, batches, transactions]);

  return (
    <div className="ll-shell">
      <aside className="ll-sidebar">
        <div className="ll-brand">
          <span className="ll-mark">↻</span>
          <span>
            looplink<span>.</span>
          </span>
        </div>
        <button type="button" className="ll-org" onClick={() => changePage("Company Profile")} title="Open Company Profile">
          <span className="ll-org-mark">
            {organization?.logoUrl ? (
              <img src={organization.logoUrl} alt={organization.name} className="ll-org-logo-img" />
            ) : (
              "♧"
            )}
          </span>
          <div>
            <strong>{organization?.name ?? activeMembership?.name ?? "Your organisation"}</strong>
            <small>{activeMembership?.role ?? "Company Profile"}</small>
          </div>
        </button>
        <p className="ll-nav-caption">WORKSPACE</p>
        <nav>
          {navigation.map((item) => (
            <button
              key={item.label}
              className={!searchResultsOpen && page === item.label ? "active" : ""}
              onClick={() => changePage(item.label)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="ll-sidebar-bottom">
          <div className="ll-impact">
            <span>♧</span>
            <strong>Keep materials in the loop.</strong>
            <p>Trade, coordinate and track circular recovery with your partners.</p>
          </div>
          <button className="ll-user" onClick={signOut}>
            <span className="ll-avatar">{(user?.firstName?.[0] ?? "U") + (user?.lastName?.[0] ?? "")}</span>
            <span>
              <strong>{[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Account"}</strong>
              <small>Sign out</small>
            </span>
            <span>↗</span>
          </button>
        </div>
      </aside>

      <div className="ll-main">
        <header className="ll-topbar">
          <div className="ll-breadcrumb-bar">
            {canGoBack && (
              <button type="button" className="ll-back-btn" onClick={goBack} aria-label="Navigate back">
                ← Back
              </button>
            )}
            <button type="button" className="ll-crumb-link" onClick={() => changePage("Overview")}>
              Workspace
            </button>
            <b>/</b>
            <strong>{searchResultsOpen ? "Search" : page}</strong>
          </div>
          <div className="ll-top-actions">
            <form className="ll-search" onSubmit={handleSearchSubmit}>
              <input
                aria-label="Search workspace"
                placeholder="Search anything (materials, grades, listings...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="ll-search-clear"
                  onClick={() => {
                    setSearch("");
                    setSearchResultsOpen(false);
                  }}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
              <button type="submit" className="ll-search-btn" aria-label="Run search">
                ⌕ Search
              </button>
            </form>
            <button
              type="button"
              className="ll-theme-btn"
              onClick={() => toggleTheme()}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? "☾ Dark" : "☀ Light"}
            </button>
            <span className="ll-user-avatar">{(user?.firstName?.[0] ?? "U") + (user?.lastName?.[0] ?? "")}</span>
          </div>
        </header>

        <main className="ll-content">
          {loading && (
            <Panel>
              <div className="ll-loading">Loading your LoopLink workspace…</div>
            </Panel>
          )}
          {error && (
            <Panel>
              <div className="ll-error">
                {error}
                <button onClick={() => void loadWorkspace()}>Retry</button>
              </div>
            </Panel>
          )}

          {searchCorrection.wasCorrected && search.trim() && (
            <div className="ll-correction-banner" role="status">
              <span>
                Showing results for <strong>“{searchCorrection.correctedQuery}”</strong> (auto-corrected from “{searchCorrection.originalQuery}”)
              </span>
              <button
                type="button"
                className="ll-text-btn"
                onClick={() => setSearch(searchCorrection.correctedQuery)}
              >
                Apply spelling
              </button>
            </div>
          )}

          <div className="ll-page-heading">
            <div>
              <small>YOUR CIRCULAR ECONOMY WORKSPACE</small>
              <h1>
                {title}
                {!searchResultsOpen && page === "Overview" && user?.firstName ? ", " + user.firstName : ""}
              </h1>
              <p>
                {searchResultsOpen
                  ? `Found ${totalSearchMatches} matching items across your workspace.`
                  : page === "Overview"
                    ? "Here’s what’s happening across your organisation."
                    : "Manage your materials, partners and circular operations."}
              </p>
            </div>
            <div className="ll-heading-actions">
              {canGoBack && (
                <button type="button" className="ll-btn ll-secondary" onClick={goBack}>
                  ← Back
                </button>
              )}
              {!searchResultsOpen && page === "Team" && (
                <button className="ll-btn ll-secondary" onClick={() => openModal("member")}>
                  ＋ Add member
                </button>
              )}
              {!searchResultsOpen && page === "Buyer Requirements" && (
                <button className="ll-btn ll-primary" onClick={() => openModal("requirement")}>
                  ＋ Post requirement
                </button>
              )}
              {!searchResultsOpen && page === "Facilities" && (
                <button className="ll-btn ll-primary" onClick={() => openModal("facility")}>
                  ＋ Create facility
                </button>
              )}
              {!searchResultsOpen && page === "Traceability" && (
                <button className="ll-btn ll-primary" onClick={() => openModal("batch")}>
                  ＋ Register batch
                </button>
              )}
              {!searchResultsOpen && page === "Collections" && (
                <>
                  <button className="ll-btn ll-secondary" onClick={() => openModal("verifyWeight")}>
                    ⚖ Verify weight
                  </button>
                  <button
                    className="ll-btn ll-primary"
                    onClick={() => {
                      const tx = transactions.find((item) => !collections.some((collection) => collection.transactionId === item.id));
                      if (!tx) {
                        flash("A transaction without a collection request is required first.");
                        return;
                      }
                      setSelectedTransaction(tx);
                      openModal("collection");
                    }}
                  >
                    ＋ Create collection
                  </button>
                </>
              )}
              {!searchResultsOpen && page === "Finance" && (
                <button className="ll-btn ll-primary" onClick={() => openModal("payment")}>
                  ＋ Record payment
                </button>
              )}
              {!searchResultsOpen && page === "Company Profile" && (
                <button className="ll-btn ll-secondary" onClick={() => openModal("permit")}>
                  ＋ Add compliance permit
                </button>
              )}
              {!searchResultsOpen && (page === "Marketplace" || page === "My Listings" || page === "Overview") && (
                <button className="ll-btn ll-primary" onClick={() => openModal("listing")}>
                  ＋ Create listing
                </button>
              )}
            </div>
          </div>

          {searchResultsOpen && globalSearchResults && (
            <div className="ll-search-results">
              {totalSearchMatches === 0 ? (
                <Panel>
                  <Empty title="No matching records found" detail="Try another keyword or check your spelling." />
                </Panel>
              ) : (
                <>
                  {globalSearchResults.materials.length > 0 && (
                    <Panel>
                      <div className="ll-panel-head">
                        <div>
                          <h2>Waste Collection Materials &amp; Grades ({globalSearchResults.materials.length})</h2>
                          <p>Matching material types and grades</p>
                        </div>
                        <button onClick={() => changePage("Collections")}>Open Collections →</button>
                      </div>
                      <div className="ll-cards">
                        {globalSearchResults.materials.map((m) => (
                          <article className="ll-card" key={m.id}>
                            <Pill>{String(m.category?.name ?? "Material")}</Pill>
                            <h3>{m.name}</h3>
                            <p>Default unit: {String(m.defaultUnit ?? "KG")}</p>
                            <div>
                              <span>Grades</span>
                              <strong>{(m.grades ?? []).map((g) => g.name).join(", ") || "Standard"}</strong>
                            </div>
                          </article>
                        ))}
                      </div>
                    </Panel>
                  )}

                  {globalSearchResults.listings.length > 0 && (
                    <Panel>
                      <div className="ll-panel-head">
                        <div>
                          <h2>Marketplace Listings ({globalSearchResults.listings.length})</h2>
                        </div>
                        <button onClick={() => changePage("Marketplace")}>Open Marketplace →</button>
                      </div>
                      <ListingTable
                        rows={globalSearchResults.listings}
                        onSelect={(item) => {
                          setSelectedListing(item);
                          openModal("offer");
                        }}
                        onBuy={(item) => {
                          setSelectedListing(item);
                          openModal("buy");
                        }}
                      />
                    </Panel>
                  )}

                  {globalSearchResults.collections.length > 0 && (
                    <Panel>
                      <div className="ll-panel-head">
                        <div>
                          <h2>Collections ({globalSearchResults.collections.length})</h2>
                        </div>
                        <button onClick={() => changePage("Collections")}>Open Collections →</button>
                      </div>
                      <div className="ll-cards">
                        {globalSearchResults.collections.map((item) => (
                          <article className="ll-card" key={item.id}>
                            <Pill>{item.status}</Pill>
                            <h3>Collection {item.id.slice(0, 8)}</h3>
                            <p>{item.materialType?.name ?? "Waste collection"}</p>
                            <div>
                              <span>Grade</span>
                              <strong>{item.materialGrade?.name ?? "Standard"}</strong>
                            </div>
                            <div>
                              <span>Quantity</span>
                              <strong>
                                {item.estimatedQuantity} {item.unit}
                              </strong>
                            </div>
                          </article>
                        ))}
                      </div>
                    </Panel>
                  )}

                  {globalSearchResults.requirements.length > 0 && (
                    <Panel>
                      <div className="ll-panel-head">
                        <div>
                          <h2>Buyer Requirements ({globalSearchResults.requirements.length})</h2>
                        </div>
                        <button onClick={() => changePage("Buyer Requirements")}>Open Requirements →</button>
                      </div>
                      <div className="ll-cards">
                        {globalSearchResults.requirements.map((item) => (
                          <article className="ll-card" key={item.id}>
                            <Pill>{item.materialType?.name ?? "Material"}</Pill>
                            <h3>{item.materialType?.name ?? item.title}</h3>
                            <p>{item.organization?.name ?? "Buyer organisation"}</p>
                          </article>
                        ))}
                      </div>
                    </Panel>
                  )}

                  {(globalSearchResults.transactions.length > 0 ||
                    globalSearchResults.offers.length > 0 ||
                    globalSearchResults.batches.length > 0 ||
                    globalSearchResults.facilities.length > 0) && (
                    <Panel>
                      <div className="ll-panel-head">
                        <div>
                          <h2>Operations &amp; Facilities Matches</h2>
                        </div>
                      </div>
                      <div className="ll-cards">
                        {globalSearchResults.transactions.map((t) => (
                          <article className="ll-card" key={t.id}>
                            <Pill>Transaction</Pill>
                            <h3>{t.reference}</h3>
                            <p>
                              {t.agreedQuantity} {t.unit} · {money(t.totalAmount, t.currency)}
                            </p>
                            <button className="ll-btn ll-secondary" onClick={() => changePage("Transactions")}>
                              View in Transactions →
                            </button>
                          </article>
                        ))}
                        {globalSearchResults.batches.map((b) => (
                          <article className="ll-card" key={b.id}>
                            <Pill>Batch</Pill>
                            <h3>{b.batchNumber}</h3>
                            <p>{b.materialType?.name ?? "Material batch"}</p>
                            <button className="ll-btn ll-secondary" onClick={() => changePage("Traceability")}>
                              View in Traceability →
                            </button>
                          </article>
                        ))}
                        {globalSearchResults.facilities.map((f) => (
                          <article className="ll-card" key={f.id}>
                            <Pill>Facility</Pill>
                            <h3>{f.name}</h3>
                            <p>{[f.city, f.state].filter(Boolean).join(", ")}</p>
                            <button className="ll-btn ll-secondary" onClick={() => changePage("Facilities")}>
                              View in Facilities →
                            </button>
                          </article>
                        ))}
                      </div>
                    </Panel>
                  )}
                </>
              )}
            </div>
          )}

          {!searchResultsOpen && page === "Overview" && (
            <>
              <section className="ll-hero">
                <div>
                  <small>BETTER TOGETHER. CIRCULAR FOREVER.</small>
                  <h2>
                    Your materials.
                    <br />
                    Someone else’s next beginning.
                  </h2>
                  <p>Connect, trade, and give valuable resources a second life.</p>
                  <button onClick={() => changePage("Marketplace")}>Explore the marketplace →</button>
                </div>
                <div className="ll-orbit">
                  ◌<span>↻</span>
                </div>
              </section>
              <div className="ll-stats">
                <button onClick={() => changePage("My Listings")}>
                  <span>Published listings</span>
                  <strong>{listings.filter((item) => item.organization?.id === activeOrganizationId).length}</strong>
                  <small>From your organisation</small>
                </button>
                <button onClick={() => changePage("Offers")}>
                  <span>Offers inbox</span>
                  <strong>{offers.filter((o) => o.status === "PENDING" || o.status === "COUNTERED").length}</strong>
                  <small>Pending offers</small>
                </button>
                <button onClick={() => changePage("Transactions")}>
                  <span>Transactions</span>
                  <strong>{transactions.length}</strong>
                  <small>Live backend records</small>
                </button>
                <button onClick={() => changePage("Collections")}>
                  <span>Collections</span>
                  <strong>{collections.length}</strong>
                  <small>Live collection requests</small>
                </button>
              </div>
              <div className="ll-two-col">
                <Panel>
                  <div className="ll-panel-head">
                    <div>
                      <h2>Your active listings</h2>
                      <p>Published materials available in the marketplace.</p>
                    </div>
                    <button onClick={() => changePage("My Listings")}>View all →</button>
                  </div>
                  <ListingTable rows={listings.filter((item) => item.organization?.id === activeOrganizationId).slice(0, 5)} />
                </Panel>
                <Panel>
                  <div className="ll-panel-head">
                    <div>
                      <h2>Your impact</h2>
                      <p>Live traceability data</p>
                    </div>
                    <span className="ll-leaf">♧</span>
                  </div>
                  <div className="ll-impact-metrics">
                    <strong>{esgMetrics.batchKg.toLocaleString()} kg</strong>
                    <span>Verified batch weight ({batches.length} batches)</span>
                    <strong>{esgMetrics.co2eSavedKg.toLocaleString()} kg</strong>
                    <span>Estimated CO₂e avoided</span>
                  </div>
                  <p className="ll-muted">
                    {smartMatches.length > 0
                      ? `${smartMatches.length} active buyer requirement(s) match your published materials.`
                      : "Calculated from verified material batches and recovery transactions."}
                  </p>
                </Panel>
              </div>
              {smartMatches.length > 0 && (
                <Panel className="ll-match-banner">
                  <div className="ll-panel-head">
                    <div>
                      <h2>Smart Buyer Matches ({smartMatches.length})</h2>
                      <p>Active buyer requirements matching your organisation’s material types.</p>
                    </div>
                    <button onClick={() => changePage("Buyer Requirements")}>View all requirements →</button>
                  </div>
                  <div className="ll-cards">
                    {smartMatches.slice(0, 3).map((req) => (
                      <article className="ll-card" key={req.id}>
                        <Pill>Smart Match</Pill>
                        <h3>{req.materialType?.name ?? req.title}</h3>
                        <p>{req.organization?.name ?? "Verified Buyer"} · {req.location ?? "Nigeria"}</p>
                        <button
                          className="ll-btn ll-primary"
                          onClick={() => {
                            setSelectedListing(req);
                            openModal("offer");
                          }}
                        >
                          Submit offer →
                        </button>
                      </article>
                    ))}
                  </div>
                </Panel>
              )}
            </>
          )}

          {!searchResultsOpen && (page === "Marketplace" || page === "My Listings") && (
            <div className="ll-stack">
              {page === "Marketplace" && (
                <Panel>
                  <div className="ll-panel-head">
                    <div>
                      <h2>Material Valuation &amp; Price Intelligence</h2>
                      <p>Estimate indicative circular market value and CO₂e impact by material type, grade, and weight.</p>
                    </div>
                    <Pill>₦{valuationResult.unitPricePerKg.toLocaleString("en-NG")} / kg</Pill>
                  </div>
                  <div className="ll-valuation-grid">
                    <label>
                      Material type
                      <select
                        value={valMaterial}
                        onChange={(e) => {
                          setValMaterial(e.target.value);
                          const found = catalogMaterials.find((m) => m.name === e.target.value);
                          setValGrade(found?.grades?.[0]?.name ?? "Standard");
                        }}
                      >
                        {catalogMaterials.map((m) => (
                          <option key={m.id} value={m.name}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Material grade
                      <select value={valGrade} onChange={(e) => setValGrade(e.target.value)}>
                        {(catalogMaterials.find((m) => m.name === valMaterial)?.grades ?? []).map((g) => (
                          <option key={g.id} value={g.name}>
                            {g.name}
                          </option>
                        ))}
                        <option value="Standard">Standard Grade</option>
                      </select>
                    </label>
                    <label>
                      Weight
                      <input type="number" min="1" value={valQty} onChange={(e) => setValQty(Number(e.target.value) || 0)} />
                    </label>
                    <label>
                      Unit
                      <select value={valUnit} onChange={(e) => setValUnit(e.target.value)}>
                        <option value="KG">KG</option>
                        <option value="TONNE">TONNE</option>
                      </select>
                    </label>
                  </div>
                  <div className="ll-valuation-summary">
                    <div>
                      <span>Indicative Gross Value</span>
                      <strong>{money(valuationResult.estimatedTotalNgn, "NGN")}</strong>
                    </div>
                    <div>
                      <span>Normalized Weight</span>
                      <strong>{valuationResult.weightKg.toLocaleString()} kg</strong>
                    </div>
                    <div>
                      <span>Estimated CO₂e Avoided</span>
                      <strong>{valuationResult.co2eSavedKg.toLocaleString()} kg CO₂e</strong>
                    </div>
                  </div>
                </Panel>
              )}
              <Panel>
                <div className="ll-panel-head">
                  <div>
                    <h2>{page === "Marketplace" ? "Available materials" : "Your organisation’s listings"}</h2>
                    <p>{visibleListings.length} published listings</p>
                  </div>
                  <Pill>Live marketplace</Pill>
                </div>
                <ListingTable
                  rows={visibleListings}
                  onSelect={(item) => {
                    setSelectedListing(item);
                    openModal("offer");
                  }}
                  onBuy={(item) => {
                    setSelectedListing(item);
                    openModal("buy");
                  }}
                />
              </Panel>
            </div>
          )}

          {!searchResultsOpen && page === "Buyer Requirements" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Active buyer requirements</h2>
                  <p>Published demand from buyers on LoopLink.</p>
                </div>
              </div>
              {requirements.length ? (
                <div className="ll-cards">
                  {requirements.map((item) => (
                    <article className="ll-card" key={item.id}>
                      <Pill>{item.materialType?.name ?? "Material"}</Pill>
                      <h3>{item.materialType?.name ?? item.title}</h3>
                      <p>{item.organization?.name ?? "Buyer organisation"}</p>
                      <div>
                        <span>Quantity</span>
                        <strong>
                          {item.minQuantity ?? "—"} – {item.maxQuantity ?? "—"} {item.unit}
                        </strong>
                      </div>
                      <div>
                        <span>Budget</span>
                        <strong>
                          {money(item.minPrice, item.currency)} – {money(item.maxPrice, item.currency)}
                        </strong>
                      </div>
                      <div>
                        <span>Location</span>
                        <strong>{item.location ?? "Not specified"}</strong>
                      </div>
                      <button
                        className="ll-btn ll-primary"
                        onClick={() => {
                          setSelectedListing(item);
                          openModal("offer");
                        }}
                      >
                        Submit offer →
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty title="No active requirements" detail="Buyer requirements published by organisations will appear here." />
              )}
            </Panel>
          )}

          {!searchResultsOpen && page === "Offers" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Offers inbox</h2>
                  <p>{offers.length} offers</p>
                </div>
              </div>
              {offers.length ? (
                <div className="ll-table-wrap">
                  <table className="ll-table">
                    <thead>
                      <tr>
                        <th>Listing / Requirement</th>
                        <th>Quantity</th>
                        <th>Offer price</th>
                        <th>Status</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {offers.map((offer) => {
                        const rel = offer as Offer & { listing?: { title?: string }; requirement?: { title?: string } };
                        return (
                        <tr key={offer.id}>
                          <td>
                            <strong>{String(rel.listing?.title ?? rel.requirement?.title ?? offer.id.slice(0, 8))}</strong>
                          </td>
                          <td>
                            {offer.quantity} {offer.unit}
                          </td>
                          <td>{money(offer.price, offer.currency)}</td>
                          <td>
                            <Pill>{offer.status}</Pill>
                          </td>
                          <td>
                            {(offer.status === "PENDING" || offer.status === "COUNTERED") && (
                              <div className="ll-row-actions">
                                <button
                                  className="ll-text-btn"
                                  onClick={() => {
                                    setSelectedOffer(offer);
                                    openModal("counter");
                                  }}
                                >
                                  Counter
                                </button>
                                <button
                                  className="ll-text-btn"
                                  onClick={async () => {
                                    try {
                                      await tradingApi.acceptOffer(offer.id, offer.id);
                                      flash("Offer accepted and transaction created.");
                                      await loadWorkspace();
                                    } catch (err) {
                                      flash(err instanceof Error ? err.message : "Could not accept offer.");
                                    }
                                  }}
                                >
                                  Accept
                                </button>
                                <button
                                  className="ll-text-btn"
                                  onClick={async () => {
                                    try {
                                      await tradingApi.rejectOffer(offer.id);
                                      flash("Offer rejected.");
                                      await loadWorkspace();
                                    } catch (err) {
                                      flash(err instanceof Error ? err.message : "Could not reject offer.");
                                    }
                                  }}
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty title="No offers yet" detail="Submit an offer from a listing or buyer requirement to start negotiating." />
              )}
            </Panel>
          )}

          {!searchResultsOpen && page === "Transactions" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Transaction history</h2>
                  <p>
                    {transactions.length} transactions · {disputes.length} disputes
                  </p>
                </div>
              </div>
              <div className="ll-table-wrap">
                <table className="ll-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Quantity</th>
                      <th>Value</th>
                      <th>Status</th>
                      <th>Collection</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>
                          <strong>{tx.reference}</strong>
                        </td>
                        <td>
                          {tx.agreedQuantity} {tx.unit}
                        </td>
                        <td>{money(tx.totalAmount, tx.currency)}</td>
                        <td>
                          <Pill>{tx.status}</Pill>
                        </td>
                        <td>
                          {collections.some((c) => c.transactionId === tx.id) ? (
                            "Requested"
                          ) : (
                            <button
                              className="ll-text-btn"
                              onClick={() => {
                                setSelectedTransaction(tx);
                                openModal("collection");
                              }}
                            >
                              Arrange collection
                            </button>
                          )}
                        </td>
                        <td>
                          <button
                            className="ll-text-btn"
                            onClick={() => {
                              setSelectedTransaction(tx);
                              openModal("dispute");
                            }}
                          >
                            Dispute
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!transactions.length && <Empty title="No transactions yet" detail="Completed purchases and accepted offers will appear here." />}
              </div>
            </Panel>
          )}

          {!searchResultsOpen && page === "Collections" && (
            <div className="ll-stack">
              <Panel>
                <div className="ll-panel-head">
                  <div>
                    <h2>Waste Collection Materials &amp; Grades</h2>
                    <p>Available recyclable material types and quality grades supported in waste collection.</p>
                  </div>
                  <Pill>{catalogMaterials.length} material types</Pill>
                </div>
                <div className="ll-cards">
                  {catalogMaterials.map((mat) => (
                    <article className="ll-card" key={mat.id}>
                      <Pill>{String(mat.category?.name ?? "Waste Material")}</Pill>
                      <h3>{mat.name}</h3>
                      <p>Default unit: {String(mat.defaultUnit ?? "KG")}</p>
                      <div>
                        <span>Eligibility</span>
                        <strong>{String(mat.eligibility ?? "ENABLED")}</strong>
                      </div>
                      <div className="ll-grades-block">
                        <span>Available grades</span>
                        <div className="ll-grade-tags">
                          {(mat.grades ?? []).length ? (
                            (mat.grades ?? []).map((g) => (
                              <span key={g.id} className="ll-grade-tag">
                                {g.name}
                              </span>
                            ))
                          ) : (
                            <span className="ll-grade-tag">Standard Grade</span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </Panel>

              <Panel>
                <div className="ll-panel-head">
                  <div>
                    <h2>Collection requests</h2>
                    <p>Pickup and delivery coordination by material type and grade.</p>
                  </div>
                </div>
                {collections.length ? (
                  <div className="ll-cards">
                    {collections.map((item) => (
                      <article className="ll-card" key={item.id}>
                        <Pill>{item.status}</Pill>
                        <h3>Collection {item.id.slice(0, 8)}</h3>
                        <p>Transaction: {item.transactionId}</p>
                        <div>
                          <span>Material type</span>
                          <strong>{item.materialType?.name ?? "Mixed / General"}</strong>
                        </div>
                        <div>
                          <span>Material grade</span>
                          <strong>{item.materialGrade?.name ?? "Standard"}</strong>
                        </div>
                        <div>
                          <span>Estimated quantity</span>
                          <strong>
                            {item.estimatedQuantity} {item.unit}
                          </strong>
                        </div>
                        <div>
                          <span>Pickup</span>
                          <strong>{String((item.pickupAddress as { city?: string } | undefined)?.city ?? "Address recorded")}</strong>
                        </div>
                        <div>
                          <span>Scheduled</span>
                          <strong>{item.scheduledAt ? new Date(String(item.scheduledAt)).toLocaleString() : "Not scheduled"}</strong>
                        </div>
                        <div className="ll-stepper">
                          {["REQUESTED", "ASSIGNED", "PICKED_UP", "DELIVERED"].map((step) => {
                            const order = ["REQUESTED", "ACCEPTED", "ASSIGNED", "SCHEDULED", "IN_PROGRESS", "PICKED_UP", "DELIVERED"];
                            const activeIdx = order.indexOf(item.status);
                            const stepIdx = order.indexOf(step);
                            return (
                              <span key={step} className={activeIdx >= stepIdx ? "done" : ""}>
                                {step.replace("_", " ")}
                              </span>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          className="ll-btn ll-secondary"
                          onClick={() => {
                            setSelectedCollection(item);
                            openModal("dispatch");
                          }}
                        >
                          Dispatch vehicle &amp; driver
                        </button>
                      </article>
                    ))}
                  </div>
                ) : (
                  <Empty title="No collection requests" detail="Create a collection from a confirmed transaction." />
                )}
              </Panel>
            </div>
          )}

          {!searchResultsOpen && page === "Traceability" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Material batches</h2>
                  <p>Registered material batches and custody records.</p>
                </div>
              </div>
              {batches.length ? (
                <div className="ll-cards">
                  {batches.map((item) => (
                    <article className="ll-card" key={item.id}>
                      <Pill>{item.status}</Pill>
                      <h3>{item.batchNumber}</h3>
                      <p>{item.materialType?.name ?? "Material batch"}</p>
                      <div>
                        <span>Quantity</span>
                        <strong>
                          {item.quantity} {item.unit}
                        </strong>
                      </div>
                      <div>
                        <span>Batch ID</span>
                        <strong>{item.id}</strong>
                      </div>
                      <button
                        type="button"
                        className="ll-btn ll-primary"
                        onClick={() => {
                          setSelectedBatch(item);
                          openModal("passport");
                        }}
                      >
                        QR Passport &amp; Custody →
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty title="No traceability batches yet" detail="Register a batch to begin recording its material journey." />
              )}
            </Panel>
          )}

          {!searchResultsOpen && page === "Finance" && (
            <div className="ll-stack">
              <div className="ll-stats">
                <div>
                  <span>Total payments</span>
                  <strong>{payments.length}</strong>
                  <small>Ledger entries</small>
                </div>
                <div>
                  <span>Paid / Settled</span>
                  <strong>{money(payments.filter((p) => p.status === "PAID").reduce((s, p) => s + Number(p.amount ?? 0), 0))}</strong>
                  <small>Confirmed funds</small>
                </div>
                <div>
                  <span>Pending settlement</span>
                  <strong>{money(payments.filter((p) => p.status !== "PAID").reduce((s, p) => s + Number(p.amount ?? 0), 0))}</strong>
                  <small>Awaiting confirmation</small>
                </div>
                <div>
                  <span>Settlements</span>
                  <strong>{settlements.length}</strong>
                  <small>Payout batches</small>
                </div>
              </div>
              <Panel>
                <div className="ll-panel-head">
                  <div>
                    <h2>Financial Ledger &amp; Payments</h2>
                    <p>Track transaction payments, confirmations, and settlements.</p>
                  </div>
                  <button className="ll-btn ll-primary" onClick={() => openModal("payment")}>
                    ＋ Record payment
                  </button>
                </div>
                {payments.length ? (
                  <div className="ll-table-wrap">
                    <table className="ll-table">
                      <thead>
                        <tr>
                          <th>Payment ID</th>
                          <th>Transaction</th>
                          <th>Amount</th>
                          <th>Method</th>
                          <th>Status</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <strong>{p.id.slice(0, 10)}</strong>
                            </td>
                            <td>{p.transactionId ?? "—"}</td>
                            <td>{money(p.amount, p.currency ?? "NGN")}</td>
                            <td>{p.method ?? "TRANSFER"}</td>
                            <td>
                              <Pill>{p.status ?? "PENDING"}</Pill>
                            </td>
                            <td>
                              {p.status !== "PAID" && (
                                <button
                                  className="ll-text-btn"
                                  onClick={async () => {
                                    try {
                                      await financeApi.confirmPayment(p.id);
                                      flash("Payment confirmed.");
                                      await loadWorkspace();
                                    } catch (err) {
                                      flash(err instanceof Error ? err.message : "Could not confirm payment.");
                                    }
                                  }}
                                >
                                  Confirm payment
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty title="No payments recorded" detail="Record a payment against a transaction to begin ledger reconciliation." />
                )}
              </Panel>
            </div>
          )}

          {!searchResultsOpen && page === "Facilities" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Organisation facilities</h2>
                  <p>Collection and delivery locations.</p>
                </div>
              </div>
              {facilities.length ? (
                <div className="ll-cards">
                  {facilities.map((item) => (
                    <article className="ll-card" key={item.id}>
                      <Pill>{item.status ?? "Facility"}</Pill>
                      <h3>{item.name}</h3>
                      <p>{[item.address, item.city, item.state].filter(Boolean).join(", ")}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty title="No facilities registered" detail="Create a facility for your organisation." />
              )}
            </Panel>
          )}

          {!searchResultsOpen && page === "Team" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Organisation members</h2>
                  <p>{members.length} members</p>
                </div>
                <button className="ll-btn ll-secondary" onClick={() => openModal("member")}>
                  ＋ Add member
                </button>
              </div>
              {members.length ? (
                <div className="ll-table-wrap">
                  <table className="ll-table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((member) => (
                        <tr key={member.id}>
                          <td>{[member.user?.firstName, member.user?.lastName].filter(Boolean).join(" ") || member.user?.email || member.userId}</td>
                          <td>{member.user?.email ?? "—"}</td>
                          <td>{member.role}</td>
                          <td>{member.isActive === false ? "Inactive" : "Active"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty title="No organisation members" detail="Add an existing LoopLink user to your organisation." />
              )}
            </Panel>
          )}

          {!searchResultsOpen && page === "Company Profile" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Company Profile</h2>
                  <p>Upload your company logo, update public business details, and save changes.</p>
                </div>
                <Pill>{verifications[0]?.status ?? organization?.status ?? "Organisation"}</Pill>
              </div>

              <form className="ll-form" onSubmit={saveCompanyProfile}>
                <div className="ll-logo-uploader ll-full">
                  <div className="ll-logo-preview">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Company logo preview" />
                    ) : (
                      <span>{(organization?.name?.[0] ?? "L").toUpperCase()}</span>
                    )}
                  </div>
                  <div className="ll-logo-actions">
                    <strong>Company Logo</strong>
                    <p>Upload a PNG, JPG, WEBP, or SVG image (max 2 MB).</p>
                    <div className="ll-row-actions">
                      <label className="ll-btn ll-secondary ll-file-btn">
                        ↑ Upload logo
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={handleLogoFileChange}
                          hidden
                        />
                      </label>
                      {logoPreview && (
                        <button
                          type="button"
                          className="ll-btn ll-secondary"
                          onClick={() => {
                            setLogoPreview("");
                            flash("Logo removed. Click Save changes to update.");
                          }}
                        >
                          Remove logo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="ll-settings-grid ll-full">
                  <label>
                    Company name
                    <input name="name" defaultValue={organization?.name ?? ""} required />
                  </label>
                  <label>
                    Organisation type
                    <select name="type" defaultValue={String(organization?.type ?? "WASTE_GENERATOR")}>
                      <option value="WASTE_GENERATOR">Waste generator</option>
                      <option value="RECYCLER">Recycler</option>
                      <option value="MANUFACTURER">Manufacturer</option>
                      <option value="COLLECTOR">Collector</option>
                      <option value="LOGISTICS_PROVIDER">Logistics provider</option>
                      <option value="COLLECTION_CENTER">Collection center</option>
                      <option value="COMMUNITY">Community organisation</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>
                  <label>
                    Contact email
                    <input name="email" type="email" defaultValue={organization?.email ?? ""} placeholder="contact@company.com" />
                  </label>
                  <label>
                    Phone number
                    <input name="phone" defaultValue={organization?.phone ?? ""} placeholder="+234 800 000 0000" />
                  </label>
                  <label>
                    Website
                    <input name="website" defaultValue={organization?.website ?? ""} placeholder="https://company.com" />
                  </label>
                  <label>
                    Workspace slug
                    <input readOnly value={String(organization?.slug ?? "Not provided")} />
                  </label>
                  <label className="ll-full">
                    Company description
                    <textarea
                      name="description"
                      defaultValue={organization?.description ?? ""}
                      placeholder="Describe your recycling, collection, or manufacturing capabilities..."
                    />
                  </label>
                </div>

                <div className="ll-form-actions">
                  <button
                    type="button"
                    className="ll-btn ll-secondary"
                    onClick={async () => {
                      if (!activeOrganizationId) return;
                      try {
                        await complianceApi.createVerification({
                          organizationId: activeOrganizationId,
                          verificationType: "ORGANIZATION_VERIFICATION",
                          status: "PENDING",
                        });
                        flash("Verification request submitted.");
                        await loadWorkspace();
                      } catch (err) {
                        flash(err instanceof Error ? err.message : "Could not submit verification.");
                      }
                    }}
                  >
                    Request verification
                  </button>
                  <button type="submit" className="ll-btn ll-primary" disabled={savingProfile}>
                    {savingProfile ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>

              <div className="ll-compliance-vault">
                <div className="ll-panel-head">
                  <div>
                    <h2>Compliance &amp; Permits Vault</h2>
                    <p>Track LAWMA, NESREA, CAC, and ISO 14001 verification records.</p>
                  </div>
                  <button type="button" className="ll-btn ll-secondary" onClick={() => openModal("permit")}>
                    ＋ Submit permit
                  </button>
                </div>
                {verifications.length ? (
                  <div className="ll-cards">
                    {verifications.map((v, idx) => (
                      <article className="ll-card" key={v.id ?? idx}>
                        <Pill>{v.status ?? "PENDING"}</Pill>
                        <h3>{String(v.verificationType ?? "ORGANIZATION_VERIFICATION").replaceAll("_", " ")}</h3>
                        <p>{v.createdAt ? `Submitted ${new Date(v.createdAt).toLocaleDateString()}` : "Active compliance record"}</p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <Empty title="No compliance permits submitted" detail="Submit your regulatory permits and certifications to earn a Verified badge." />
                )}
              </div>
            </Panel>
          )}

          {!searchResultsOpen && page === "Reports" && (
            <div className="ll-stack">
              <Panel>
                <div className="ll-panel-head">
                  <div>
                    <h2>Verified Environmental Impact &amp; ESG Report</h2>
                    <p>Distinguishes collected material, verified batches, and recovered output.</p>
                  </div>
                  <button
                    className="ll-btn ll-primary"
                    onClick={() => {
                      const csv = [
                        "Metric,Value,Unit",
                        `Collected Material,${esgMetrics.collectedKg},KG`,
                        `Verified Batch Weight,${esgMetrics.batchKg},KG`,
                        `Recovered / Traded Weight,${esgMetrics.recoveredKg},KG`,
                        `Estimated CO2e Avoided,${esgMetrics.co2eSavedKg},KG CO2e`,
                      ].join("\n");
                      const link = document.createElement("a");
                      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
                      link.download = "looplink-esg-impact-report.csv";
                      link.click();
                      URL.revokeObjectURL(link.href);
                    }}
                  >
                    ↓ Export ESG Impact CSV
                  </button>
                </div>
                <div className="ll-stats">
                  <div>
                    <span>Collected weight</span>
                    <strong>{esgMetrics.collectedKg.toLocaleString()} kg</strong>
                    <small>{collections.length} collection requests</small>
                  </div>
                  <div>
                    <span>Verified batch weight</span>
                    <strong>{esgMetrics.batchKg.toLocaleString()} kg</strong>
                    <small>{batches.length} registered batches</small>
                  </div>
                  <div>
                    <span>Recovered / traded</span>
                    <strong>{esgMetrics.recoveredKg.toLocaleString()} kg</strong>
                    <small>{transactions.length} transactions</small>
                  </div>
                  <div>
                    <span>Estimated CO₂e avoided</span>
                    <strong>{esgMetrics.co2eSavedKg.toLocaleString()} kg</strong>
                    <small>Material-specific factors</small>
                  </div>
                </div>
              </Panel>
              <Panel>
                <div className="ll-panel-head">
                  <div>
                    <h2>Workspace report</h2>
                    <p>Live operational and recovery summary from the backend.</p>
                  </div>
                  <button
                    className="ll-btn ll-secondary"
                    onClick={() => {
                      const csv = [
                        "Listing,Quantity,Unit,Price,Currency,Status",
                        ...listings.map((item) =>
                          [item.title, item.quantity, item.unit, item.askingPrice ?? "", item.currency ?? "NGN", item.status]
                            .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
                            .join(",")
                        ),
                      ].join("\n");
                      const link = document.createElement("a");
                      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
                      link.download = "looplink-listings.csv";
                      link.click();
                      URL.revokeObjectURL(link.href);
                    }}
                  >
                    ↓ Export listings CSV
                  </button>
                </div>
                <div className="ll-stats">
                  <div>
                    <span>Listings</span>
                    <strong>{reportSummary?.listingsCount ?? listings.length}</strong>
                  </div>
                  <div>
                    <span>Transactions</span>
                    <strong>{reportSummary?.transactionsCount ?? transactions.length}</strong>
                  </div>
                  <div>
                    <span>Total volume</span>
                    <strong>{reportSummary ? `${reportSummary.totalVolume.toLocaleString()} units` : "—"}</strong>
                  </div>
                  <div>
                    <span>Trade value</span>
                    <strong>{reportSummary ? money(reportSummary.totalValue) : "—"}</strong>
                  </div>
                </div>
              </Panel>
            </div>
          )}

          {!searchResultsOpen && page === "Settings" && (
            <Panel>
              <div className="ll-panel-head">
                <div>
                  <h2>Workspace Settings &amp; Appearance</h2>
                  <p>Manage your display theme and quick organisation settings.</p>
                </div>
                <Pill>{theme === "dark" ? "Dark mode" : "Light mode"}</Pill>
              </div>
              <div className="ll-theme-panel">
                <div>
                  <strong>Appearance</strong>
                  <p>Switch between light and dark mode across the entire LoopLink workspace.</p>
                </div>
                <div className="ll-row-actions">
                  <button
                    type="button"
                    className={`ll-btn ${theme === "light" ? "ll-primary" : "ll-secondary"}`}
                    onClick={() => toggleTheme("light")}
                  >
                    ☀ Light mode
                  </button>
                  <button
                    type="button"
                    className={`ll-btn ${theme === "dark" ? "ll-primary" : "ll-secondary"}`}
                    onClick={() => toggleTheme("dark")}
                  >
                    ☾ Dark mode
                  </button>
                </div>
              </div>
              <div className="ll-form-actions">
                <button type="button" className="ll-btn ll-primary" onClick={() => changePage("Company Profile")}>
                  Edit Company Profile &amp; Logo →
                </button>
              </div>
            </Panel>
          )}
        </main>
      </div>

      {modal && (
        <ModalShell
          title={
            (
              {
                listing: "Create a material listing",
                requirement: "Post a buyer requirement",
                facility: "Create a facility",
                batch: "Register a traceability batch",
                collection: "Arrange a collection",
                member: "Add an organisation member",
                offer: "Submit an offer",
                counter: "Counter offer",
                verifyWeight: "Verify scale weight",
                dispute: "Raise a dispute",
                buy: "Purchase material",
                passport: "Material Batch QR Passport",
                dispatch: "Dispatch Vehicle & Driver",
                payment: "Record Transaction Payment",
                permit: "Submit Compliance Permit",
              } as Record<Exclude<Modal, null>, string>
            )[modal]
          }
          close={() => setModal(null)}
        >
          <form className="ll-form" onSubmit={submit}>
            {(modal === "listing" || modal === "requirement" || modal === "batch" || modal === "collection") && (
              <label className="ll-full">
                Material type
                <select
                  name="materialTypeId"
                  required={modal !== "collection"}
                  value={selectedMaterialTypeId}
                  onChange={(e) => setSelectedMaterialTypeId(e.target.value)}
                >
                  <option value="">{modal === "collection" ? "Select waste material type (optional)" : "Select material type"}</option>
                  {catalogMaterials.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(modal === "listing" || modal === "requirement" || modal === "batch" || modal === "collection") && (
              <label className="ll-full">
                Material grade
                <select name="materialGradeId" defaultValue="">
                  <option value="">No grade selected</option>
                  {availableGrades.map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {selectedMaterialTypeId ? grade.name : `${grade.typeName} · ${grade.name}`}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {modal === "listing" && (
              <>
                <label className="ll-full">
                  Listing title
                  <input name="title" required placeholder="e.g. Clean sorted PET flakes" />
                </label>
                <label>
                  Quantity
                  <input name="quantity" type="number" min="0.01" step="0.01" required />
                </label>
                <label>
                  Unit
                  <select name="unit">
                    <option>KG</option>
                    <option>TONNE</option>
                    <option>UNIT</option>
                  </select>
                </label>
                <label>
                  Asking price (NGN)
                  <input name="askingPrice" type="number" min="0" />
                </label>
                <label>
                  Listing mode
                  <select name="mode">
                    <option value="NEGOTIABLE">Negotiable</option>
                    <option value="FIXED_PRICE">Fixed price</option>
                    <option value="FREE">Free</option>
                  </select>
                </label>
                <label className="ll-full">
                  Facility
                  <select name="facilityId">
                    <option value="">No facility selected</option>
                    {facilities.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="ll-full">
                  Description
                  <textarea name="description" />
                </label>
              </>
            )}
            {modal === "requirement" && (
              <>
                <label>
                  Minimum quantity
                  <input name="minQuantity" type="number" min="0" />
                </label>
                <label>
                  Maximum quantity
                  <input name="maxQuantity" type="number" min="0" />
                </label>
                <label>
                  Minimum price (NGN)
                  <input name="minPrice" type="number" min="0" />
                </label>
                <label>
                  Maximum price (NGN)
                  <input name="maxPrice" type="number" min="0" />
                </label>
                <label>
                  Unit
                  <select name="unit">
                    <option>KG</option>
                    <option>TONNE</option>
                    <option>UNIT</option>
                  </select>
                </label>
                <label>
                  Location
                  <input name="location" placeholder="City, state" />
                </label>
                <label className="ll-full">
                  Description
                  <textarea name="description" />
                </label>
              </>
            )}
            {modal === "facility" && (
              <>
                <label className="ll-full">
                  Facility name
                  <input name="name" required />
                </label>
                <label className="ll-full">
                  Street address
                  <input name="address" required />
                </label>
                <label>
                  City
                  <input name="city" required />
                </label>
                <label>
                  State
                  <input name="state" required />
                </label>
              </>
            )}
            {modal === "batch" && (
              <>
                <label className="ll-full">
                  Batch number
                  <input name="batchNumber" required />
                </label>
                <label>
                  Quantity
                  <input name="quantity" type="number" min="0.01" step="0.01" required />
                </label>
                <label>
                  Unit
                  <select name="unit">
                    <option>KG</option>
                    <option>TONNE</option>
                    <option>UNIT</option>
                  </select>
                </label>
              </>
            )}
            {modal === "collection" && selectedTransaction && (
              <>
                <p className="ll-form-note ll-full">
                  Transaction {selectedTransaction.reference} · {selectedTransaction.agreedQuantity} {selectedTransaction.unit}
                </p>
                <label>
                  Estimated quantity
                  <input name="quantity" type="number" min="0.01" step="0.01" defaultValue={selectedTransaction.agreedQuantity} required />
                </label>
                <label>
                  Pickup street
                  <input name="pickupStreet" required />
                </label>
                <label>
                  Pickup city
                  <input name="pickupCity" required />
                </label>
                <label>
                  Pickup state
                  <input name="pickupState" required />
                </label>
                <label>
                  Delivery street
                  <input name="deliveryStreet" />
                </label>
                <label>
                  Delivery city
                  <input name="deliveryCity" />
                </label>
                <label>
                  Delivery state
                  <input name="deliveryState" />
                </label>
                <label className="ll-full">
                  Scheduled time
                  <input name="scheduledAt" type="datetime-local" />
                </label>
              </>
            )}
            {modal === "member" && (
              <>
                <label className="ll-full">
                  Existing LoopLink user ID
                  <input name="userId" required />
                </label>
                <label className="ll-full">
                  Role
                  <select name="role">
                    <option value="STAFF">Staff</option>
                    <option value="ADMIN">Admin</option>
                    <option value="COLLECTOR">Collector</option>
                    <option value="VIEWER">Viewer</option>
                    <option value="OPERATIONS_MANAGER">Operations manager</option>
                    <option value="PROCUREMENT_MANAGER">Procurement manager</option>
                    <option value="FINANCE_MANAGER">Finance manager</option>
                  </select>
                </label>
                <p className="ll-form-note">The backend adds an existing user by user ID; it does not send email invitations.</p>
              </>
            )}
            {(modal === "offer" || modal === "buy") && selectedListing && (
              <>
                <p className="ll-form-note ll-full">
                  {selectedListing.title} · {Number("quantity" in selectedListing ? selectedListing.quantity : selectedListing.maxQuantity ?? 0)} {selectedListing.unit}
                </p>
                <label>
                  Quantity
                  <input
                    name="quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={Number("quantity" in selectedListing ? selectedListing.quantity : selectedListing.maxQuantity ?? 0) || undefined}
                    defaultValue={Number("quantity" in selectedListing ? selectedListing.quantity : selectedListing.minQuantity ?? 1)}
                    required
                  />
                </label>
                {modal === "offer" && (
                  <label>
                    Offer price (NGN)
                    <input name="price" type="number" min="0.01" required />
                  </label>
                )}
                <p className="ll-form-note ll-full">
                  {modal === "buy"
                    ? "This creates a direct purchase transaction. Collection scheduling is a separate step."
                    : "The offer endpoint accepts quantity, unit, price and currency."}
                </p>
              </>
            )}
            {modal === "counter" && selectedOffer && (
              <>
                <p className="ll-form-note ll-full">
                  Current offer: {selectedOffer.quantity} {selectedOffer.unit} @ {money(selectedOffer.price, selectedOffer.currency)}
                </p>
                <label>
                  Quantity ({selectedOffer.unit})
                  <input name="quantity" type="number" min="0.01" step="0.01" defaultValue={selectedOffer.quantity} required />
                </label>
                <label>
                  Counter price ({selectedOffer.currency})
                  <input name="price" type="number" min="0.01" step="0.01" defaultValue={selectedOffer.price} required />
                </label>
                <label className="ll-full">
                  Message
                  <textarea name="message" placeholder="Optional counter proposal note" />
                </label>
              </>
            )}
            {modal === "verifyWeight" && (
              <>
                <label className="ll-full">
                  Material batch
                  <select name="batchId" required defaultValue="">
                    {batches.length ? (
                      <option value="" disabled>
                        Select batch
                      </option>
                    ) : (
                      <option value="" disabled>
                        Register a batch in Traceability first
                      </option>
                    )}
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.batchNumber} · {b.quantity} {b.unit}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Verified quantity
                  <input name="verifiedQuantity" type="number" min="0.01" step="0.01" required />
                </label>
                <label>
                  Unit
                  <select name="unit">
                    <option>KG</option>
                    <option>TONNE</option>
                    <option>UNIT</option>
                  </select>
                </label>
                <label>
                  Weighing location
                  <input name="weighingLocation" placeholder="e.g. Ikeja Weighbridge" />
                </label>
                <label>
                  Scale reference
                  <input name="scaleReference" placeholder="e.g. SCALE-001" />
                </label>
              </>
            )}
            {modal === "dispute" && selectedTransaction && (
              <>
                <p className="ll-form-note ll-full">Transaction {selectedTransaction.reference}</p>
                <label className="ll-full">
                  Dispute category
                  <select name="disputeType">
                    <option value="QUANTITY">Quantity discrepancy</option>
                    <option value="QUALITY">Quality mismatch</option>
                    <option value="DELIVERY">Delivery issue</option>
                    <option value="PAYMENT">Payment issue</option>
                  </select>
                </label>
                <label className="ll-full">
                  Reason &amp; details
                  <textarea name="reason" required placeholder="Describe the discrepancy or issue..." />
                </label>
              </>
            )}
            {modal === "passport" && selectedBatch && (
              <div className="ll-passport ll-full">
                <div className="ll-qr-box">
                  <svg viewBox="0 0 21 21" className="ll-qr-svg" role="img" aria-label={`QR code for ${selectedBatch.batchNumber}`}>
                    {buildQrMatrix(`LOOPLINK:${selectedBatch.id}:${selectedBatch.batchNumber}`).map((row, r) =>
                      row.map((on, c) =>
                        on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="currentColor" /> : null
                      )
                    )}
                  </svg>
                </div>
                <div className="ll-passport-meta">
                  <Pill>{selectedBatch.status}</Pill>
                  <h3>{selectedBatch.batchNumber}</h3>
                  <p>{selectedBatch.materialType?.name ?? "Recyclable Material Batch"}</p>
                  <div className="ll-passport-facts">
                    <span>
                      <small>Verified Quantity</small>
                      <strong>
                        {selectedBatch.quantity} {selectedBatch.unit}
                      </strong>
                    </span>
                    <span>
                      <small>Passport ID</small>
                      <strong>{selectedBatch.id}</strong>
                    </span>
                  </div>
                  <div className="ll-stepper">
                    <span className="done">CREATED</span>
                    <span className={selectedBatch.status !== "AVAILABLE" ? "done" : ""}>WEIGHED</span>
                    <span className={selectedBatch.status === "IN_TRANSIT" || selectedBatch.status === "DELIVERED" || selectedBatch.status === "PROCESSED" ? "done" : ""}>IN TRANSIT</span>
                    <span className={selectedBatch.status === "PROCESSED" ? "done" : ""}>RECOVERED</span>
                  </div>
                </div>
              </div>
            )}
            {modal === "dispatch" && selectedCollection && (
              <>
                <p className="ll-form-note ll-full">Collection {selectedCollection.id.slice(0, 8)} · {selectedCollection.estimatedQuantity} {selectedCollection.unit}</p>
                <label className="ll-full">
                  Vehicle identifier / Plate number
                  <input name="vehicleIdentifier" required placeholder="e.g. LAG-482-XK" />
                </label>
                <label>
                  Driver name
                  <input name="driverName" placeholder="e.g. Ibrahim Musa" />
                </label>
                <label>
                  Driver phone
                  <input name="driverPhone" placeholder="+234 800 000 0000" />
                </label>
                <label className="ll-full">
                  Scheduled dispatch time
                  <input name="scheduledAt" type="datetime-local" />
                </label>
              </>
            )}
            {modal === "payment" && (
              <>
                <label className="ll-full">
                  Transaction
                  <select name="transactionId" required defaultValue="">
                    <option value="" disabled>Select transaction</option>
                    {transactions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.reference} · {money(t.totalAmount, t.currency)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Amount (NGN)
                  <input name="amount" type="number" min="1" step="0.01" required />
                </label>
                <label>
                  Payment method
                  <select name="method">
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="ESCROW">Escrow Wallet</option>
                    <option value="CARD">Card</option>
                  </select>
                </label>
              </>
            )}
            {modal === "permit" && (
              <>
                <label className="ll-full">
                  Permit / Certification Type
                  <select name="verificationType">
                    <option value="LAWMA_PERMIT">LAWMA Waste Operator Permit</option>
                    <option value="NESREA_PERMIT">NESREA Environmental Permit</option>
                    <option value="CAC_REGISTRATION">CAC Business Registration</option>
                    <option value="ISO_14001">ISO 14001 Environmental Management</option>
                    <option value="ORGANIZATION_VERIFICATION">General Organisation Verification</option>
                  </select>
                </label>
                <p className="ll-form-note ll-full">
                  Submitting a permit creates a compliance verification record for your organisation.
                </p>
              </>
            )}
            <div className="ll-form-actions">
              <button type="button" className="ll-btn ll-secondary" onClick={() => setModal(null)}>
                {modal === "passport" ? "Close" : "Cancel"}
              </button>
              {modal !== "passport" && (
              <button type="submit" className="ll-btn ll-primary">
                {modal === "listing"
                  ? "Publish listing"
                  : modal === "requirement"
                    ? "Post requirement"
                    : modal === "facility"
                      ? "Create facility"
                      : modal === "batch"
                        ? "Register batch"
                        : modal === "collection"
                          ? "Create collection"
                          : modal === "member"
                            ? "Add member"
                            : modal === "counter"
                              ? "Send counter offer"
                              : modal === "verifyWeight"
                                ? "Record weight"
                                : modal === "dispute"
                                  ? "Submit dispute"
                                  : modal === "dispatch"
                                    ? "Dispatch vehicle"
                                    : modal === "payment"
                                      ? "Record payment"
                                      : modal === "permit"
                                        ? "Submit permit"
                                        : modal === "buy"
                                          ? "Confirm purchase"
                                          : "Submit offer"}
              </button>
              )}
            </div>
          </form>
        </ModalShell>
      )}

      {notice && (
        <div className="ll-toast" role="status">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}
    </div>
  );
}

function ListingTable({ rows, onSelect, onBuy }: { rows: Listing[]; onSelect?: (item: Listing) => void; onBuy?: (item: Listing) => void }) {
  if (!rows.length) return <Empty title="No listings found" detail="Create a listing or adjust your search to see available materials." />;
  return (
    <div className="ll-table-wrap">
      <table className="ll-table">
        <thead>
          <tr>
            <th>Material</th>
            <th>Quantity</th>
            <th>Price / unit</th>
            <th>Organisation</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.title}</strong>
                <small>
                  {item.materialType?.name ?? "Material"}
                  {item.materialGrade?.name ? ` · ${item.materialGrade.name}` : ""}
                </small>
              </td>
              <td>
                {item.quantity} {item.unit}
              </td>
              <td>{money(item.askingPrice, item.currency)}</td>
              <td>{item.organization?.name ?? "—"}</td>
              <td>
                <Pill>{item.status}</Pill>
              </td>
              <td>
                <div className="ll-row-actions">
                  {onSelect && (
                    <button className="ll-text-btn" onClick={() => onSelect(item)}>
                      Offer
                    </button>
                  )}
                  {onBuy && (
                    <button className="ll-text-btn" onClick={() => onBuy(item)}>
                      Buy
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
