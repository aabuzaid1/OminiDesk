import User from "../../models/User";
import AppError from "../../errors/AppError";
import {
  createAccessToken,
  createRefreshToken
} from "../../helpers/CreateTokens";
import { SerializeUser } from "../../helpers/SerializeUser";
import Queue from "../../models/Queue";
import { supabase } from "../SupabaseService";

interface SerializedUser {
  id: number;
  name: string;
  email: string;
  profile: string;
  queues: Queue[];
}

interface Request {
  email: string;
  password: string;
}

interface Response {
  serializedUser: SerializedUser;
  token: string;
  refreshToken: string;
}

const AuthUserService = async ({
  email,
  password
}: Request): Promise<Response> => {
  // 1. Authenticate via Supabase Auth
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email,
      password
    });

  if (authError || !authData.user) {
    throw new AppError("ERR_INVALID_CREDENTIALS", 401);
  }

  // 2. Check if user exists in local Users table
  let user = await User.findOne({
    where: { email },
    include: ["queues"]
  });

  // 3. If first login, auto-create user in local table
  if (!user) {
    const supaUser = authData.user;
    user = await User.create(
      {
        name:
          supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          email.split("@")[0],
        email,
        password, // triggers @BeforeCreate hash
        profile: "admin"
      },
      { include: ["queues"] }
    );

    await user.reload({ include: ["queues"] });
  }

  // 4. Generate internal JWT tokens
  const token = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const serializedUser = SerializeUser(user);

  return {
    serializedUser,
    token,
    refreshToken
  };
};

export default AuthUserService;

