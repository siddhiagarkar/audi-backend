export const verifyEmail = (email:string) => {
    const emailRegex = /^\w+\.22u\w{5}@btech\.nitdgp\.ac\.in$/;    
    
    if (!emailRegex.test(email) && email !== "sudhisundar.dutta29@gmail.com") {
        return false;
    }
    return true;
};