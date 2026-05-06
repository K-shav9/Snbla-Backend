
class UserAPI {
    async myProfile(user: any) {
        return user;
    }
}

export const userAPI = new UserAPI();