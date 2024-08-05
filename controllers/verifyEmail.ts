export const verifyEmail = (email:string) => {
    const emailRegex = /^\w+\.22u\w{5}@btech\.nitdgp\.ac\.in$/;    
    
    if (!emailRegex.test(email) && email !== process.env.ADMIN_EMAIL) {
        return false;
    }
    return true;
};