interface M_user{
    _id:string;
    name: string;
    email: string
    phone: string;
    dob: string;
    address: string;
    avatar: string;
    role:string;
    flag:boolean;
    availableBalance:number;
    appBalance:number;
    provider: 'local' | 'Oauth';
}

interface M_nhanvien{
    _id:    string;
    name:   string;
    email:  string
    avatar: string;
    role:   string;
    location: {
        provinceId: string;
        province:   string;
        district:   string;
        ward:       string;
        detail:     string;
        region:     string;
        regionId:   string;
    }
}


//KYC
interface KYC_user_dt{
    front : string | null | undefined;
    back  : string | null | undefined;
}
interface KYC_Step_Props{
    handleStep : (step:number)=>void;
    move       : (page:number)=>void;
    check      : ()=>void;
    done       : number;
    dturl      : KYC_user_dt | null;
}