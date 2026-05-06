export const catchAsyncError = (passedFunction: any) => (req: any, res: any, next: any) => {
    Promise.resolve(passedFunction(req, res, next))
      .catch((error) => {
        error.stack = error.stack || new Error().stack;
        next(error);
      });
  };
  