import Layout from "./Layout.jsx";

import Login from "./Login";

import Signup from "./Signup";

import Directory from "./Directory";

import ListingDetail from "./ListingDetail";

import TheLocal from "./TheLocal";

import Profile from "./Profile";

import Account from "./Account";

import Settings from "./Settings";

import Help from "./Help";

import FindContractor from "./FindContractor";

import ProfileManagement from "./ProfileManagement";

import CreateListing from "./CreateListing";

import ManageListing from "./ManageListing";

import Favorites from "./Favorites";

import Coupons from "./Coupons";

import ServiceProviders from "./ServiceProviders";

import TermsOfService from "./TermsOfService";

import TermsOfUse from "./TermsOfUse";

import PrivacyPolicy from "./PrivacyPolicy";

import ContactUs from "./ContactUs";

import ManageBasicInfo from "./ManageBasicInfo";

import ManageBusinessDetails from "./ManageBusinessDetails";

import ManageMedia from "./ManageMedia";

import ManageHours from "./ManageHours";

import ManageLocations from "./ManageLocations";

import ManagePricing from "./ManagePricing";

import ManageTeam from "./ManageTeam";

import ManageBlog from "./ManageBlog";

import CreateBlogPost from "./CreateBlogPost";

import EditBlogPost from "./EditBlogPost";

import BlogPost from "./BlogPost";

import Messages from "./Messages";

import ManageJobs from "./ManageJobs";

import ManageFranchise from "./ManageFranchise";

import ManageCoupons from "./ManageCoupons";

import ManageServiceArea from "./ManageServiceArea";

import ManageSocials from "./ManageSocials";

import ManageLeads from "./ManageLeads";

import RequestService from "./RequestService";

import MyCustomers from "./MyCustomers";

import MyContractors from "./MyContractors";

import MyListings from "./MyListings";

import Projects from "./Projects";

import ProjectDetail from "./ProjectDetail";

import ManageUserProject from "./ManageUserProject";

import LocalProjects from "./LocalProjects";

import ListingBlog from "./ListingBlog";

import ListingJobs from "./ListingJobs";

import Jobs from "./Jobs";

import ManageShop from "./ManageShop";

import LocalShops from "./LocalShops";

import ListingFranchise from "./ListingFranchise";

import ManageNotesFiles from "./ManageNotesFiles";

import ManageSurveys from "./ManageSurveys";

import ManageGiftCards from "./ManageGiftCards";

import Classifieds from "./Classifieds";

import CreateYardSale from "./CreateYardSale";

import YardSales from "./YardSales";

import ManageAffiliate from "./ManageAffiliate";

import ManageSubscriptions from "./ManageSubscriptions";

import ManageAutoDealers from "./ManageAutoDealers";

import ManageRealEstate from "./ManageRealEstate";

import Autos from "./Autos";

import RealEstate from "./RealEstate";

import MyPersonalContractors from "./MyPersonalContractors";

import MyPersonalProjects from "./MyPersonalProjects";

import MyPersonalClassifieds from "./MyPersonalClassifieds";

import JobSearch from "./JobSearch";

import MyPersonalFavorites from "./MyPersonalFavorites";

import MyPersonalSubscriptions from "./MyPersonalSubscriptions";

import MyPersonalGiftCards from "./MyPersonalGiftCards";

import MyPersonalFranchising from "./MyPersonalFranchising";

import MyPersonalAffiliate from "./MyPersonalAffiliate";

import MyPersonalProfile from "./MyPersonalProfile";

import ProfileSettings from "./ProfileSettings";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Login: Login,
    
    Signup: Signup,
    
    Directory: Directory,
    
    ListingDetail: ListingDetail,
    
    TheLocal: TheLocal,
    
    Profile: Profile,
    
    Account: Account,
    
    Settings: Settings,
    
    Help: Help,
    
    FindContractor: FindContractor,
    
    ProfileManagement: ProfileManagement,
    
    CreateListing: CreateListing,
    
    ManageListing: ManageListing,
    
    Favorites: Favorites,
    
    Coupons: Coupons,
    
    ServiceProviders: ServiceProviders,
    
    TermsOfService: TermsOfService,
    
    TermsOfUse: TermsOfUse,
    
    PrivacyPolicy: PrivacyPolicy,
    
    ContactUs: ContactUs,
    
    ManageBasicInfo: ManageBasicInfo,
    
    ManageBusinessDetails: ManageBusinessDetails,
    
    ManageMedia: ManageMedia,
    
    ManageHours: ManageHours,
    
    ManageLocations: ManageLocations,
    
    ManagePricing: ManagePricing,
    
    ManageTeam: ManageTeam,
    
    ManageBlog: ManageBlog,
    
    CreateBlogPost: CreateBlogPost,
    
    EditBlogPost: EditBlogPost,
    
    BlogPost: BlogPost,
    
    Messages: Messages,
    
    ManageJobs: ManageJobs,
    
    ManageFranchise: ManageFranchise,
    
    ManageCoupons: ManageCoupons,
    
    ManageServiceArea: ManageServiceArea,
    
    ManageSocials: ManageSocials,
    
    ManageLeads: ManageLeads,
    
    RequestService: RequestService,
    
    MyCustomers: MyCustomers,
    
    MyContractors: MyContractors,
    
    MyListings: MyListings,
    
    Projects: Projects,
    
    ProjectDetail: ProjectDetail,
    
    ManageUserProject: ManageUserProject,
    
    LocalProjects: LocalProjects,
    
    ListingBlog: ListingBlog,
    
    ListingJobs: ListingJobs,
    
    Jobs: Jobs,
    
    ManageShop: ManageShop,
    
    LocalShops: LocalShops,
    
    ListingFranchise: ListingFranchise,
    
    ManageNotesFiles: ManageNotesFiles,
    
    ManageSurveys: ManageSurveys,
    
    ManageGiftCards: ManageGiftCards,
    
    Classifieds: Classifieds,
    
    CreateYardSale: CreateYardSale,
    
    YardSales: YardSales,
    
    ManageAffiliate: ManageAffiliate,
    
    ManageSubscriptions: ManageSubscriptions,
    
    ManageAutoDealers: ManageAutoDealers,
    
    ManageRealEstate: ManageRealEstate,
    
    Autos: Autos,
    
    RealEstate: RealEstate,
    
    MyPersonalContractors: MyPersonalContractors,
    
    MyPersonalProjects: MyPersonalProjects,
    
    MyPersonalClassifieds: MyPersonalClassifieds,
    
    JobSearch: JobSearch,
    
    MyPersonalFavorites: MyPersonalFavorites,
    
    MyPersonalSubscriptions: MyPersonalSubscriptions,
    
    MyPersonalGiftCards: MyPersonalGiftCards,
    
    MyPersonalFranchising: MyPersonalFranchising,
    
    MyPersonalAffiliate: MyPersonalAffiliate,
    
    MyPersonalProfile: MyPersonalProfile,
    
    ProfileSettings: ProfileSettings,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    // Pages that should render without Layout (Auth pages)
    const authPages = ['/Login', '/Signup', '/login', '/signup'];
    const isAuthPage = authPages.includes(location.pathname);
    
    if (isAuthPage) {
        return (
            <Routes>
                <Route path="/Login" element={<Login />} />
                <Route path="/Signup" element={<Signup />} />
            </Routes>
        );
    }
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Directory />} />
                
                
                <Route path="/Directory" element={<Directory />} />
                
                <Route path="/ListingDetail" element={<ListingDetail />} />
                
                <Route path="/TheLocal" element={<TheLocal />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/Account" element={<Account />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/Help" element={<Help />} />
                
                <Route path="/FindContractor" element={<FindContractor />} />
                
                <Route path="/ProfileManagement" element={<ProfileManagement />} />
                
                <Route path="/CreateListing" element={<CreateListing />} />
                
                <Route path="/ManageListing" element={<ManageListing />} />
                
                <Route path="/Favorites" element={<Favorites />} />
                
                <Route path="/Coupons" element={<Coupons />} />
                
                <Route path="/ServiceProviders" element={<ServiceProviders />} />
                
                <Route path="/TermsOfService" element={<TermsOfService />} />
                
                <Route path="/TermsOfUse" element={<TermsOfUse />} />
                
                <Route path="/PrivacyPolicy" element={<PrivacyPolicy />} />
                
                <Route path="/ContactUs" element={<ContactUs />} />
                
                <Route path="/ManageBasicInfo" element={<ManageBasicInfo />} />
                
                <Route path="/ManageBusinessDetails" element={<ManageBusinessDetails />} />
                
                <Route path="/ManageMedia" element={<ManageMedia />} />
                
                <Route path="/ManageHours" element={<ManageHours />} />
                
                <Route path="/ManageLocations" element={<ManageLocations />} />
                
                <Route path="/ManagePricing" element={<ManagePricing />} />
                
                <Route path="/ManageTeam" element={<ManageTeam />} />
                
                <Route path="/ManageBlog" element={<ManageBlog />} />
                
                <Route path="/CreateBlogPost" element={<CreateBlogPost />} />
                
                <Route path="/EditBlogPost" element={<EditBlogPost />} />
                
                <Route path="/BlogPost" element={<BlogPost />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/ManageJobs" element={<ManageJobs />} />
                
                <Route path="/ManageFranchise" element={<ManageFranchise />} />
                
                <Route path="/ManageCoupons" element={<ManageCoupons />} />
                
                <Route path="/ManageServiceArea" element={<ManageServiceArea />} />
                
                <Route path="/ManageSocials" element={<ManageSocials />} />
                
                <Route path="/ManageLeads" element={<ManageLeads />} />
                
                <Route path="/RequestService" element={<RequestService />} />
                
                <Route path="/MyCustomers" element={<MyCustomers />} />
                
                <Route path="/MyContractors" element={<MyContractors />} />
                
                <Route path="/MyListings" element={<MyListings />} />
                
                <Route path="/Projects" element={<Projects />} />
                
                <Route path="/ProjectDetail" element={<ProjectDetail />} />
                
                <Route path="/ManageUserProject" element={<ManageUserProject />} />
                
                <Route path="/LocalProjects" element={<LocalProjects />} />
                
                <Route path="/ListingBlog" element={<ListingBlog />} />
                
                <Route path="/ListingJobs" element={<ListingJobs />} />
                
                <Route path="/Jobs" element={<Jobs />} />
                
                <Route path="/ManageShop" element={<ManageShop />} />
                
                <Route path="/LocalShops" element={<LocalShops />} />
                
                <Route path="/ListingFranchise" element={<ListingFranchise />} />
                
                <Route path="/ManageNotesFiles" element={<ManageNotesFiles />} />
                
                <Route path="/ManageSurveys" element={<ManageSurveys />} />
                
                <Route path="/ManageGiftCards" element={<ManageGiftCards />} />
                
                <Route path="/Classifieds" element={<Classifieds />} />
                
                <Route path="/CreateYardSale" element={<CreateYardSale />} />
                
                <Route path="/YardSales" element={<YardSales />} />
                
                <Route path="/ManageAffiliate" element={<ManageAffiliate />} />
                
                <Route path="/ManageSubscriptions" element={<ManageSubscriptions />} />
                
                <Route path="/ManageAutoDealers" element={<ManageAutoDealers />} />
                
                <Route path="/ManageRealEstate" element={<ManageRealEstate />} />
                
                <Route path="/Autos" element={<Autos />} />
                
                <Route path="/RealEstate" element={<RealEstate />} />
                
                <Route path="/MyPersonalContractors" element={<MyPersonalContractors />} />
                
                <Route path="/MyPersonalProjects" element={<MyPersonalProjects />} />
                
                <Route path="/MyPersonalClassifieds" element={<MyPersonalClassifieds />} />
                
                <Route path="/JobSearch" element={<JobSearch />} />
                
                <Route path="/MyPersonalFavorites" element={<MyPersonalFavorites />} />
                
                <Route path="/MyPersonalSubscriptions" element={<MyPersonalSubscriptions />} />
                
                <Route path="/MyPersonalGiftCards" element={<MyPersonalGiftCards />} />
                
                <Route path="/MyPersonalFranchising" element={<MyPersonalFranchising />} />
                
                <Route path="/MyPersonalAffiliate" element={<MyPersonalAffiliate />} />
                
                <Route path="/MyPersonalProfile" element={<MyPersonalProfile />} />
                
                <Route path="/ProfileSettings" element={<ProfileSettings />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}