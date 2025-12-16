export interface User {
    id: string;
    name: string;
    email: string;
    progress: UserProgress;
}

export interface UserProgress {
    daysPracticing: number;
    scenariosTried: number;
    skillsExplored: number;
}

export interface DatabaseService {
    getUserByEmail(email: string): Promise<User | null>;
    createUser(name: string, email: string): Promise<User>;
    updateProgress(userId: string, progress: Partial<UserProgress>): Promise<User>;
    getAllUsers(): Promise<User[]>; // For "linking progress" / leaderboard later
}

class MockDatabase implements DatabaseService {
    private getUsers(): User[] {
        const users = localStorage.getItem("db_users");
        return users ? JSON.parse(users) : [];
    }

    private saveUsers(users: User[]) {
        localStorage.setItem("db_users", JSON.stringify(users));
    }

    async getUserByEmail(email: string): Promise<User | null> {
        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 300));
        const users = this.getUsers();
        return users.find((u) => u.email === email) || null;
    }

    async createUser(name: string, email: string): Promise<User> {
        await new Promise((resolve) => setTimeout(resolve, 300));
        const users = this.getUsers();
        if (users.find((u) => u.email === email)) {
            throw new Error("User already exists");
        }
        const newUser: User = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            email,
            progress: {
                daysPracticing: 0,
                scenariosTried: 0,
                skillsExplored: 0,
            },
        };
        users.push(newUser);
        this.saveUsers(users);
        return newUser;
    }

    async updateProgress(userId: string, progress: Partial<UserProgress>): Promise<User> {
        await new Promise((resolve) => setTimeout(resolve, 300));
        const users = this.getUsers();
        const index = users.findIndex((u) => u.id === userId);
        if (index === -1) throw new Error("User not found");

        users[index].progress = { ...users[index].progress, ...progress };
        this.saveUsers(users);
        return users[index];
    }

    async getAllUsers(): Promise<User[]> {
        await new Promise((resolve) => setTimeout(resolve, 300));
        return this.getUsers();
    }
}

export const db = new MockDatabase();
