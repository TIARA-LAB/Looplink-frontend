"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  asItems, authApi, collectionsApi, complianceApi, materialsApi, marketplaceApi, organizationsApi,
  reportsApi, traceabilityApi, tradingApi, type Listing, type MaterialType, type Offer, type Organization,
  type ReportSummary, type Transaction, type Collection, type Batch, type BuyerRequirement
} from "@/services/looplinkService";
import { useAuthStore } from "@/store/auth";

type Page = "Overview" | "Marketplace" | "My Listings" | "Buyer Requirements" | "Offers" | "Transactions" | "Collections" | "Traceability" | "Facilities" | "Team" | "Reports" | "Settings";
type Modal = "listing" | "requirement" | "facility" | "batch" | "collection" | "member" | "offer" | "counter" | "verifyWeight" | "dispute" | "buy" | null;
const navigation: { label: Page; icon: string }[] = [
  { label: "Overview", icon: "⌂" }, { label: "Marketplace", icon: "▦" },
  { label: "My Listings", icon: "□" }, { label: "Buyer Requirements", icon: "◎" },
  { label: "Offers", icon: "◇" }, { label: "Transactions", icon: "⇄" },
  { label: "Collections", icon: "▱" }, { label: "Traceability", icon: "⌘" },
  { label: "Facilities", icon: "▤" }, { label: "Team", icon: "♧" },
  { label: "Reports", icon: "▥" }, { label: "Settings", icon: "⚙" },
];

function items<T>(value: T[] | { data?: T[]; items?: T[] } | null | undefined): T[] {
  return asItems(value as any);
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
  return <div className="ll-empty"><span>◌</span><strong>{title}</strong><p>{detail}</p></div>;
}
function ModalShell({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  return <div className="ll-overlay" onMouseDown={close}><section className="ll-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}><header><div><small>LOOPLINK WORKSPACE</small><h2>{title}</h2></div><button type="button" className="ll-icon-btn" onClick={close}>×</button></header>{children}</section></div>;
}

export default function LoopLinkWorkspace({ initialPage = "Overview" }: { initialPage?: Page }) {
  const router = useRouter();
  const { user, tokens, organizations, organizationId, setUser, setOrganization, clearAuth } = useAuthStore();
  const [page, setPage] = useState<Page>(initialPage);
  const [modal, setModal] = useState<Modal>(null);
  const [selectedListing, setSelectedListing] = useState<Listing | BuyerRequirement | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [requirements, setRequirements] = useState<BuyerRequirement[]>([]);
  const [materialTypes, setMaterialTypes] = useState<MaterialType[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [facilities, setFacilities] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [reportSummary, setReportSummary] = useState<ReportSummary | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const activeOrganizationId = organizationId ?? organizations[0]?.id ?? null;
  const visibleListings = useMemo(() => listings.filter((item) => {
    const mine = page !== "My Listings" || item.organization?.id === activeOrganizationId;
    const matches = (item.title + " " + (item.materialType?.name ?? "") + " " + (item.facility?.city ?? "")).toLowerCase().includes(search.toLowerCase());
    return mine && matches;
  }), [listings, page, activeOrganizationId, search]);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4200);
  }
  function changePage(next: Page) {
    setPage(next);
    setSearch("");
    setModal(null);
  }
  async function loadWorkspace() {
    setLoading(true);
    setError("");
    try {
      const [profile, typeData, listingData, requirementData, offerData, transactionData, batchData, disputeData, summaryData] = await Promise.all([
        authApi.me(),
        materialsApi.types(),
        marketplaceApi.listings({ page: 1, limit: 100, status: "PUBLISHED" }),
        marketplaceApi.requirements({ page: 1, limit: 100, status: "ACTIVE" }),
        tradingApi.offers(1, 100).catch(() => []),
        tradingApi.transactions(1, 100),
        traceabilityApi.batches(activeOrganizationId ?? undefined, 1, 100),
        complianceApi.disputes().catch(() => []),
        reportsApi.summary().catch(() => null),
      ]);
      setUser(profile);
      const typeList = await Promise.all(typeData.map(async (type) => ({ ...type, grades: await materialsApi.grades(type.id).catch(() => []) })));
      setMaterialTypes(typeList);
      const listingList = items(listingData);
      const transactionList = items(transactionData);
      setListings(listingList);
      setRequirements(items(requirementData));
      setOffers(items(offerData as any));
      setTransactions(transactionList);
      setBatches(items(batchData));
      setDisputes(items(disputeData as any));
      setReportSummary(summaryData);
      const collectionLists = await Promise.all(transactionList.map((tx) => collectionsApi.list({ transactionId: tx.id, page: 1, limit: 100 }).catch(() => [])));
      setCollections(collectionLists.flatMap((list) => items(list as any)));
      if (activeOrganizationId) {
        const [org, facilityList, memberList, verificationList] = await Promise.all([
          organizationsApi.get(activeOrganizationId).catch(() => null),
          organizationsApi.facilities(activeOrganizationId).catch(() => []),
          organizationsApi.members(activeOrganizationId).catch(() => []),
          complianceApi.verifications(activeOrganizationId).catch(() => []),
        ]);
        setOrganization(org);
        setFacilities(facilityList);
        setMembers(memberList);
        setVerifications(items(verificationList as any));
      } else {
        setOrganization(null);
        setFacilities([]);
        setMembers([]);
        setVerifications([]);
      }
      if (!organizationId && organizations[0]?.id) setOrganization(organizations[0].id);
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
    // Workspace refresh is deliberately tied to the active organisation only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, tokens?.accessToken, activeOrganizationId]);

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
          name: String(form.get("name")), address: String(form.get("address")),
          city: String(form.get("city")), state: String(form.get("state")),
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
        const pickupAddress = { street: String(form.get("pickupStreet")), city: String(form.get("pickupCity")), state: String(form.get("pickupState")), country: "Nigeria" };
        const deliveryAddress = { street: String(form.get("deliveryStreet") || ""), city: String(form.get("deliveryCity") || ""), state: String(form.get("deliveryState") || ""), country: "Nigeria" };
        const scheduledAt = String(form.get("scheduledAt") || "");
        await collectionsApi.create({
          transactionId: selectedTransaction.id, pickupAddress, deliveryAddress,
          estimatedQuantity: Number(form.get("quantity")), unit: selectedTransaction.unit,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
        });
        flash("Collection request created.");
      } else if (modal === "member" && activeOrganizationId) {
        await organizationsApi.inviteMember(activeOrganizationId, { userId: String(form.get("userId")), role: String(form.get("role")) });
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
      } else if ((modal === "offer" || modal === "buy") && selectedListing) {
        const quantity = Number(form.get("quantity"));
        if (modal === "buy") {
          if (!("title" in selectedListing) || !("askingPrice" in selectedListing)) throw new Error("Direct purchase is available for a material listing only.");
          await tradingApi.directPurchase({ listingId: selectedListing.id, quantity, fulfillmentMode: "PLATFORM_COORDINATED" });
          flash("Purchase completed and transaction created.");
        } else {
          const isRequirement = "minQuantity" in selectedListing;
          await tradingApi.submitOffer({
            ...(isRequirement ? { requirementId: selectedListing.id } : { listingId: selectedListing.id }),
            quantity, unit: selectedListing.unit,
            price: Number(form.get("price")), currency: "NGN",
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

  async function signOut() {
    try { await authApi.logout(tokens?.refreshToken); } catch { /* clear the local session regardless */ }
    clearAuth();
    router.replace("/login");
  }

  const title = page === "Overview" ? "Good morning" : page;
  const activeMembership = organizations.find((item) => item.id === activeOrganizationId);

  return (
    <div className="ll-shell">
      <aside className="ll-sidebar">
        <div className="ll-brand"><span className="ll-mark">↻</span><span>looplink<span>.</span></span></div>
        <div className="ll-org"><span className="ll-org-mark">♧</span><div><strong>{organization?.name ?? activeMembership?.name ?? "Your organisation"}</strong><small>{activeMembership?.role ?? "Workspace"}</small></div></div>
        <p className="ll-nav-caption">WORKSPACE</p>
        <nav>{navigation.map((item) => <button key={item.label} className={page === item.label ? "active" : ""} onClick={() => changePage(item.label)}><span>{item.icon}</span>{item.label}</button>)}</nav>
        <div className="ll-sidebar-bottom"><div className="ll-impact"><span>♧</span><strong>Keep materials in the loop.</strong><p>Trade, coordinate and track circular recovery with your partners.</p></div><button className="ll-user" onClick={signOut}><span className="ll-avatar">{(user?.firstName?.[0] ?? "U") + (user?.lastName?.[0] ?? "")}</span><span><strong>{[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Account"}</strong><small>Sign out</small></span><span>↗</span></button></div>
      </aside>

      <div className="ll-main">
        <header className="ll-topbar"><div><span>Workspace</span><b>/</b><strong>{page}</strong></div><div className="ll-top-actions"><label className="ll-search"><span>⌕</span><input placeholder="Search this workspace..." value={search} onChange={(e) => setSearch(e.target.value)} /></label><span className="ll-user-avatar">{(user?.firstName?.[0] ?? "U") + (user?.lastName?.[0] ?? "")}</span></div></header>
        <main className="ll-content">
          {loading && <Panel><div className="ll-loading">Loading your LoopLink workspace…</div></Panel>}
          {error && <Panel><div className="ll-error">{error}<button onClick={() => void loadWorkspace()}>Retry</button></div></Panel>}
          <div className="ll-page-heading"><div><small>YOUR CIRCULAR ECONOMY WORKSPACE</small><h1>{title}{page === "Overview" && user?.firstName ? ", " + user.firstName : ""}</h1><p>{page === "Overview" ? "Here’s what’s happening across your organisation." : "Manage your materials, partners and circular operations."}</p></div><div className="ll-heading-actions">
            {page === "Team" && <button className="ll-btn ll-secondary" onClick={() => setModal("member")}>＋ Add member</button>}
            {page === "Buyer Requirements" && <button className="ll-btn ll-primary" onClick={() => setModal("requirement")}>＋ Post requirement</button>}
            {page === "Facilities" && <button className="ll-btn ll-primary" onClick={() => setModal("facility")}>＋ Create facility</button>}
            {page === "Traceability" && <button className="ll-btn ll-primary" onClick={() => setModal("batch")}>＋ Register batch</button>}
            {page === "Collections" && <><button className="ll-btn ll-secondary" onClick={() => setModal("verifyWeight")}>⚖ Verify weight</button><button className="ll-btn ll-primary" onClick={() => { const tx = transactions.find((item) => !collections.some((collection) => collection.transactionId === item.id)); if (!tx) { flash("A transaction without a collection request is required first."); return; } setSelectedTransaction(tx); setModal("collection"); }}>＋ Create collection</button></>}
            {(page === "Marketplace" || page === "My Listings" || page === "Overview") && <button className="ll-btn ll-primary" onClick={() => setModal("listing")}>＋ Create listing</button>}
          </div></div>

          {page === "Overview" && <><section className="ll-hero"><div><small>BETTER TOGETHER. CIRCULAR FOREVER.</small><h2>Your materials.<br />Someone else’s next beginning.</h2><p>Connect, trade, and give valuable resources a second life.</p><button onClick={() => changePage("Marketplace")}>Explore the marketplace →</button></div><div className="ll-orbit">◌<span>↻</span></div></section><div className="ll-stats">
            <button onClick={() => changePage("My Listings")}><span>Published listings</span><strong>{listings.filter((item) => item.organization?.id === activeOrganizationId).length}</strong><small>From your organisation</small></button>
            <button onClick={() => changePage("Offers")}><span>Offers inbox</span><strong>{offers.filter((o) => o.status === "PENDING" || o.status === "COUNTERED").length}</strong><small>Pending offers</small></button>
            <button onClick={() => changePage("Transactions")}><span>Transactions</span><strong>{transactions.length}</strong><small>Live backend records</small></button>
            <button onClick={() => changePage("Collections")}><span>Collections</span><strong>{collections.length}</strong><small>Live collection requests</small></button>
          </div><div className="ll-two-col"><Panel><div className="ll-panel-head"><div><h2>Your active listings</h2><p>Published materials available in the marketplace.</p></div><button onClick={() => changePage("My Listings")}>View all →</button></div><ListingTable rows={listings.filter((item) => item.organization?.id === activeOrganizationId).slice(0, 5)} /></Panel><Panel><div className="ll-panel-head"><div><h2>Your impact</h2><p>Live traceability data</p></div><span className="ll-leaf">♧</span></div><div className="ll-impact-metrics"><strong>{batches.length}</strong><span>Registered batches</span><strong>{transactions.length}</strong><span>Transactions recorded</span></div><p className="ll-muted">Environmental impact totals and time-series analytics are not exposed by the current backend.</p></Panel></div></>}

          {(page === "Marketplace" || page === "My Listings") && <Panel><div className="ll-panel-head"><div><h2>{page === "Marketplace" ? "Available materials" : "Your organisation’s listings"}</h2><p>{visibleListings.length} published listings</p></div><Pill>Live marketplace</Pill></div><ListingTable rows={visibleListings} onSelect={(item) => { setSelectedListing(item); setModal("offer"); }} onBuy={(item) => { setSelectedListing(item); setModal("buy"); }} /></Panel>}

          {page === "Buyer Requirements" && <Panel><div className="ll-panel-head"><div><h2>Active buyer requirements</h2><p>Published demand from buyers on LoopLink.</p></div></div>{requirements.length ? <div className="ll-cards">{requirements.map((item) => <article className="ll-card" key={item.id}><Pill>{item.materialType?.name ?? "Material"}</Pill><h3>{item.materialType?.name ?? item.title}</h3><p>{item.organization?.name ?? "Buyer organisation"}</p><div><span>Quantity</span><strong>{item.minQuantity ?? "—"} – {item.maxQuantity ?? "—"} {item.unit}</strong></div><div><span>Budget</span><strong>{money(item.minPrice, item.currency)} – {money(item.maxPrice, item.currency)}</strong></div><div><span>Location</span><strong>{item.location ?? "Not specified"}</strong></div><button className="ll-btn ll-primary" onClick={() => { setSelectedListing(item); setModal("offer"); }}>Submit offer →</button></article>)}</div> : <Empty title="No active requirements" detail="Buyer requirements published by organisations will appear here." />}</Panel>}

          {page === "Offers" && <Panel><div className="ll-panel-head"><div><h2>Offers inbox</h2><p>{offers.length} offers</p></div></div>{offers.length ? <div className="ll-table-wrap"><table className="ll-table"><thead><tr><th>Listing / Requirement</th><th>Quantity</th><th>Offer price</th><th>Status</th><th /></tr></thead><tbody>{offers.map((offer) => <tr key={offer.id}><td><strong>{String((offer as any).listing?.title ?? (offer as any).requirement?.title ?? offer.id.slice(0, 8))}</strong></td><td>{offer.quantity} {offer.unit}</td><td>{money(offer.price, offer.currency)}</td><td><Pill>{offer.status}</Pill></td><td>{(offer.status === "PENDING" || offer.status === "COUNTERED") && <div className="ll-row-actions"><button className="ll-text-btn" onClick={() => { setSelectedOffer(offer); setModal("counter"); }}>Counter</button><button className="ll-text-btn" onClick={async () => { try { await tradingApi.acceptOffer(offer.id, offer.id); flash("Offer accepted and transaction created."); await loadWorkspace(); } catch (err) { flash(err instanceof Error ? err.message : "Could not accept offer."); } }}>Accept</button><button className="ll-text-btn" onClick={async () => { try { await tradingApi.rejectOffer(offer.id); flash("Offer rejected."); await loadWorkspace(); } catch (err) { flash(err instanceof Error ? err.message : "Could not reject offer."); } }}>Reject</button></div>}</td></tr>)}</tbody></table></div> : <Empty title="No offers yet" detail="Submit an offer from a listing or buyer requirement to start negotiating." />}</Panel>}

          {page === "Transactions" && <Panel><div className="ll-panel-head"><div><h2>Transaction history</h2><p>{transactions.length} transactions · {disputes.length} disputes</p></div></div><div className="ll-table-wrap"><table className="ll-table"><thead><tr><th>Reference</th><th>Quantity</th><th>Value</th><th>Status</th><th>Collection</th><th /></tr></thead><tbody>{transactions.map((tx) => <tr key={tx.id}><td><strong>{tx.reference}</strong></td><td>{tx.agreedQuantity} {tx.unit}</td><td>{money(tx.totalAmount, tx.currency)}</td><td><Pill>{tx.status}</Pill></td><td>{collections.some((c) => c.transactionId === tx.id) ? "Requested" : <button className="ll-text-btn" onClick={() => { setSelectedTransaction(tx); setModal("collection"); }}>Arrange collection</button>}</td><td><button className="ll-text-btn" onClick={() => { setSelectedTransaction(tx); setModal("dispute"); }}>Dispute</button></td></tr>)}</tbody></table>{!transactions.length && <Empty title="No transactions yet" detail="Completed purchases and accepted offers will appear here." />}</div></Panel>}

          {page === "Collections" && <Panel><div className="ll-panel-head"><div><h2>Collection requests</h2><p>Pickup and delivery coordination.</p></div></div>{collections.length ? <div className="ll-cards">{collections.map((item) => <article className="ll-card" key={item.id}><Pill>{item.status}</Pill><h3>Collection {item.id.slice(0, 8)}</h3><p>Transaction: {item.transactionId}</p><div><span>Estimated quantity</span><strong>{item.estimatedQuantity} {item.unit}</strong></div><div><span>Pickup</span><strong>{String((item.pickupAddress as any)?.city ?? "Address recorded")}</strong></div><div><span>Scheduled</span><strong>{item.scheduledAt ? new Date(String(item.scheduledAt)).toLocaleString() : "Not scheduled"}</strong></div></article>)}</div> : <Empty title="No collection requests" detail="Create a collection from a confirmed transaction." />}</Panel>}

          {page === "Traceability" && <Panel><div className="ll-panel-head"><div><h2>Material batches</h2><p>Registered material batches and custody records.</p></div></div>{batches.length ? <div className="ll-cards">{batches.map((item) => <article className="ll-card" key={item.id}><Pill>{item.status}</Pill><h3>{item.batchNumber}</h3><p>{item.materialType?.name ?? "Material batch"}</p><div><span>Quantity</span><strong>{item.quantity} {item.unit}</strong></div><div><span>Batch ID</span><strong>{item.id}</strong></div></article>)}</div> : <Empty title="No traceability batches yet" detail="Register a batch to begin recording its material journey." />}</Panel>}

          {page === "Facilities" && <Panel><div className="ll-panel-head"><div><h2>Organisation facilities</h2><p>Collection and delivery locations.</p></div></div>{facilities.length ? <div className="ll-cards">{facilities.map((item) => <article className="ll-card" key={item.id}><Pill>{item.status ?? "Facility"}</Pill><h3>{item.name}</h3><p>{[item.address, item.city, item.state].filter(Boolean).join(", ")}</p></article>)}</div> : <Empty title="No facilities registered" detail="Create a facility for your organisation." />}</Panel>}

          {page === "Team" && <Panel><div className="ll-panel-head"><div><h2>Organisation members</h2><p>{members.length} members</p></div><button className="ll-btn ll-secondary" onClick={() => setModal("member")}>＋ Add member</button></div>{members.length ? <div className="ll-table-wrap"><table className="ll-table"><thead><tr><th>Member</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>{members.map((member) => <tr key={member.id}><td>{[member.user?.firstName, member.user?.lastName].filter(Boolean).join(" ") || member.user?.email || member.userId}</td><td>{member.user?.email ?? "—"}</td><td>{member.role}</td><td>{member.isActive === false ? "Inactive" : "Active"}</td></tr>)}</tbody></table></div> : <Empty title="No organisation members" detail="Add an existing LoopLink user to your organisation." />}</Panel>}

          {page === "Reports" && <Panel><div className="ll-panel-head"><div><h2>Workspace report</h2><p>Live operational and recovery summary from the backend.</p></div><button className="ll-btn ll-secondary" onClick={() => { const csv = ["Listing,Quantity,Unit,Price,Currency,Status", ...listings.map((item) => [item.title,item.quantity,item.unit,item.askingPrice ?? "",item.currency ?? "NGN",item.status].map((v) => '"' + String(v).replaceAll('"','""') + '"').join(","))].join("\n"); const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "looplink-listings.csv"; link.click(); URL.revokeObjectURL(link.href); }}>↓ Export listings CSV</button></div><div className="ll-stats"><div><span>Listings</span><strong>{reportSummary?.listingsCount ?? listings.length}</strong></div><div><span>Transactions</span><strong>{reportSummary?.transactionsCount ?? transactions.length}</strong></div><div><span>Total volume</span><strong>{reportSummary ? `${reportSummary.totalVolume.toLocaleString()} units` : "—"}</strong></div><div><span>Trade value</span><strong>{reportSummary ? money(reportSummary.totalValue) : "—"}</strong></div></div></Panel>}

          {page === "Settings" && <Panel><div className="ll-panel-head"><div><h2>Organisation profile &amp; verification</h2><p>Manage your organisation details and verification status.</p></div><Pill>{verifications[0]?.status ?? organization?.status ?? "Organisation"}</Pill></div><form className="ll-form" onSubmit={async (e) => { e.preventDefault(); if (!activeOrganizationId) return; const form = new FormData(e.currentTarget); try { await organizationsApi.update(activeOrganizationId, { name: String(form.get("name")), type: String(form.get("type")) }); flash("Organisation profile updated."); await loadWorkspace(); } catch (err) { flash(err instanceof Error ? err.message : "Could not update organisation."); } }}><div className="ll-settings-grid"><label>Organisation name<input name="name" defaultValue={organization?.name ?? ""} required /></label><label>Organisation type<select name="type" defaultValue={String(organization?.type ?? "WASTE_GENERATOR")}><option value="WASTE_GENERATOR">Waste generator</option><option value="RECYCLER">Recycler</option><option value="BUYER">Buyer</option><option value="MANUFACTURER">Manufacturer</option><option value="COLLECTOR">Collector</option><option value="LOGISTICS_PROVIDER">Logistics provider</option><option value="COMMUNITY_ORG">Community organisation</option></select></label><label>Slug<input readOnly value={String(organization?.slug ?? "Not provided")} /></label><label>Current role<input readOnly value={activeMembership?.role ?? ""} /></label></div><div className="ll-form-actions"><button type="button" className="ll-btn ll-secondary" onClick={async () => { if (!activeOrganizationId) return; try { await complianceApi.createVerification({ organizationId: activeOrganizationId, verificationType: "ORGANIZATION_VERIFICATION", status: "PENDING" }); flash("Verification request submitted."); await loadWorkspace(); } catch (err) { flash(err instanceof Error ? err.message : "Could not submit verification."); } }}>Request verification</button><button type="submit" className="ll-btn ll-primary">Save profile</button></div></form></Panel>}
        </main>
      </div>

      {modal && <ModalShell title={({ listing: "Create a material listing", requirement: "Post a buyer requirement", facility: "Create a facility", batch: "Register a traceability batch", collection: "Arrange a collection", member: "Add an organisation member", offer: "Submit an offer", counter: "Counter offer", verifyWeight: "Verify scale weight", dispute: "Raise a dispute", buy: "Purchase material" } as Record<Exclude<Modal, null>, string>)[modal]} close={() => setModal(null)}>
        <form className="ll-form" onSubmit={submit}>
          {(modal === "listing" || modal === "requirement" || modal === "batch") && <label className="ll-full">Material type<select name="materialTypeId" required defaultValue=""><option value="" disabled>Select material type</option>{materialTypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
          {(modal === "listing" || modal === "requirement" || modal === "batch") && <label className="ll-full">Material grade<select name="materialGradeId" defaultValue=""><option value="">No grade selected</option>{materialTypes.flatMap((type) => (type.grades ?? []).map((grade) => <option key={grade.id} value={grade.id}>{type.name} · {grade.name}</option>))}</select></label>}
          {modal === "listing" && <><label className="ll-full">Listing title<input name="title" required placeholder="e.g. Clean sorted PET flakes" /></label><label>Quantity<input name="quantity" type="number" min="0.01" step="0.01" required /></label><label>Unit<select name="unit"><option>KG</option><option>TONNE</option><option>UNIT</option></select></label><label>Asking price (NGN)<input name="askingPrice" type="number" min="0" /></label><label>Listing mode<select name="mode"><option value="NEGOTIABLE">Negotiable</option><option value="FIXED_PRICE">Fixed price</option><option value="FREE">Free</option></select></label><label className="ll-full">Facility<select name="facilityId"><option value="">No facility selected</option>{facilities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="ll-full">Description<textarea name="description" /></label><p className="ll-form-note">Image upload is not exposed by the current backend API.</p></>}
          {modal === "requirement" && <><label>Minimum quantity<input name="minQuantity" type="number" min="0" /></label><label>Maximum quantity<input name="maxQuantity" type="number" min="0" /></label><label>Minimum price (NGN)<input name="minPrice" type="number" min="0" /></label><label>Maximum price (NGN)<input name="maxPrice" type="number" min="0" /></label><label>Unit<select name="unit"><option>KG</option><option>TONNE</option><option>UNIT</option></select></label><label>Location<input name="location" placeholder="City, state" /></label><label className="ll-full">Description<textarea name="description" /></label></>}
          {modal === "facility" && <><label className="ll-full">Facility name<input name="name" required /></label><label className="ll-full">Street address<input name="address" required /></label><label>City<input name="city" required /></label><label>State<input name="state" required /></label></>}
          {modal === "batch" && <><label className="ll-full">Batch number<input name="batchNumber" required /></label><label>Quantity<input name="quantity" type="number" min="0.01" step="0.01" required /></label><label>Unit<select name="unit"><option>KG</option><option>TONNE</option><option>UNIT</option></select></label></>}
          {modal === "collection" && selectedTransaction && <><p className="ll-form-note ll-full">Transaction {selectedTransaction.reference} · {selectedTransaction.agreedQuantity} {selectedTransaction.unit}</p><label>Estimated quantity<input name="quantity" type="number" min="0.01" step="0.01" defaultValue={selectedTransaction.agreedQuantity} required /></label><label>Pickup street<input name="pickupStreet" required /></label><label>Pickup city<input name="pickupCity" required /></label><label>Pickup state<input name="pickupState" required /></label><label>Delivery street<input name="deliveryStreet" /></label><label>Delivery city<input name="deliveryCity" /></label><label>Delivery state<input name="deliveryState" /></label><label className="ll-full">Scheduled time<input name="scheduledAt" type="datetime-local" /></label></>}
          {modal === "member" && <><label className="ll-full">Existing LoopLink user ID<input name="userId" required /></label><label className="ll-full">Role<select name="role"><option value="STAFF">Staff</option><option value="ADMIN">Admin</option><option value="COLLECTOR">Collector</option><option value="VIEWER">Viewer</option><option value="OPERATIONS_MANAGER">Operations manager</option><option value="PROCUREMENT_MANAGER">Procurement manager</option><option value="FINANCE_MANAGER">Finance manager</option></select></label><p className="ll-form-note">The backend adds an existing user by user ID; it does not send email invitations.</p></>}
          {(modal === "offer" || modal === "buy") && selectedListing && <><p className="ll-form-note ll-full">{selectedListing.title} · {"quantity" in selectedListing ? selectedListing.quantity : selectedListing.maxQuantity} {selectedListing.unit}</p><label>Quantity<input name="quantity" type="number" min="0.01" step="0.01" max={"quantity" in selectedListing ? selectedListing.quantity : selectedListing.maxQuantity} defaultValue={"quantity" in selectedListing ? selectedListing.quantity : selectedListing.minQuantity} required /></label>{modal === "offer" && <label>Offer price (NGN)<input name="price" type="number" min="0.01" required /></label>}<p className="ll-form-note ll-full">{modal === "buy" ? "This creates a direct purchase transaction. Collection scheduling is a separate step." : "The offer endpoint accepts quantity, unit, price and currency."}</p></>}
          {modal === "counter" && selectedOffer && <><p className="ll-form-note ll-full">Current offer: {selectedOffer.quantity} {selectedOffer.unit} @ {money(selectedOffer.price, selectedOffer.currency)}</p><label>Quantity ({selectedOffer.unit})<input name="quantity" type="number" min="0.01" step="0.01" defaultValue={selectedOffer.quantity} required /></label><label>Counter price ({selectedOffer.currency})<input name="price" type="number" min="0.01" step="0.01" defaultValue={selectedOffer.price} required /></label><label className="ll-full">Message<textarea name="message" placeholder="Optional counter proposal note" /></label></>}
          {modal === "verifyWeight" && <><label className="ll-full">Material batch<select name="batchId" required defaultValue="">{batches.length ? <option value="" disabled>Select batch</option> : <option value="" disabled>Register a batch in Traceability first</option>}{batches.map((b) => <option key={b.id} value={b.id}>{b.batchNumber} · {b.quantity} {b.unit}</option>)}</select></label><label>Verified quantity<input name="verifiedQuantity" type="number" min="0.01" step="0.01" required /></label><label>Unit<select name="unit"><option>KG</option><option>TONNE</option><option>UNIT</option></select></label><label>Weighing location<input name="weighingLocation" placeholder="e.g. Ikeja Weighbridge" /></label><label>Scale reference<input name="scaleReference" placeholder="e.g. SCALE-001" /></label></>}
          {modal === "dispute" && selectedTransaction && <><p className="ll-form-note ll-full">Transaction {selectedTransaction.reference}</p><label className="ll-full">Dispute category<select name="disputeType"><option value="QUANTITY">Quantity discrepancy</option><option value="QUALITY">Quality mismatch</option><option value="DELIVERY">Delivery issue</option><option value="PAYMENT">Payment issue</option></select></label><label className="ll-full">Reason &amp; details<textarea name="reason" required placeholder="Describe the discrepancy or issue..." /></label></>}
          <div className="ll-form-actions"><button type="button" className="ll-btn ll-secondary" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="ll-btn ll-primary">{modal === "listing" ? "Publish listing" : modal === "requirement" ? "Post requirement" : modal === "facility" ? "Create facility" : modal === "batch" ? "Register batch" : modal === "collection" ? "Create collection" : modal === "member" ? "Add member" : modal === "counter" ? "Send counter offer" : modal === "verifyWeight" ? "Record weight" : modal === "dispute" ? "Submit dispute" : modal === "buy" ? "Confirm purchase" : "Submit offer"}</button></div>
        </form>
      </ModalShell>}
      {notice && <div className="ll-toast" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}
    </div>
  );
}

function ListingTable({ rows, onSelect, onBuy }: { rows: Listing[]; onSelect?: (item: Listing) => void; onBuy?: (item: Listing) => void }) {
  if (!rows.length) return <Empty title="No listings found" detail="Create a listing or adjust your search to see available materials." />;
  return <div className="ll-table-wrap"><table className="ll-table"><thead><tr><th>Material</th><th>Quantity</th><th>Price / unit</th><th>Organisation</th><th>Status</th><th /></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><strong>{item.title}</strong><small>{item.materialType?.name ?? "Material"}</small></td><td>{item.quantity} {item.unit}</td><td>{money(item.askingPrice, item.currency)}</td><td>{item.organization?.name ?? "—"}</td><td><Pill>{item.status}</Pill></td><td><div className="ll-row-actions">{onSelect && <button className="ll-text-btn" onClick={() => onSelect(item)}>Offer</button>}{onBuy && <button className="ll-text-btn" onClick={() => onBuy(item)}>Buy</button>}</div></td></tr>)}</tbody></table></div>;
}
