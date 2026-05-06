import passport from 'passport';
// import { Strategy as LocalStrategy } from 'passport-local';
import passportJWT from 'passport-jwt';
import constant from '../constant';
import { db } from '../config/database';
import userService from '../services/user.service';

const JWTStrategy = passportJWT.Strategy;
const ExtractJWT = passportJWT.ExtractJwt;

const filterJson = (obj: any, unwantedKeys: any): any => {
  const filteredObj: any = {};
  Object.keys(obj).forEach((key) => {
    if (unwantedKeys?.indexOf(key) === -1) {
      filteredObj[key] = obj[key];
    }
  });
  return filteredObj;
};

passport.use("jwt",
  new JWTStrategy(
    {
      jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET_KEY || 'default_secret_key',
      passReqToCallback: false
    },
    async (jwt_payload: any, done: any) => {
      console.log("jwt_payload ", jwt_payload)
      try {
        const user: any = jwt_payload?.roleId === 1 ? await userService.getUserAdminByIdService(jwt_payload.id) : await db?.User.findByPk(jwt_payload?.id) ; // db.Admin.findByPk(jwt_payload.id);

        if (!user) {
          return done(null, false, { message: constant.msg.adminNotFound });
        }

        // Filter out sensitive fields
        let userJson: any = user.toJSON();
        const role: any = await db.Role.findByPk(userJson?.roleId);
        userJson.role = role.name;
        userJson = filterJson(userJson, ['password']);
        return done(null, userJson);
      } catch (err: any) {
        return done(err);
      }
    }
  )
);

export default passport;
