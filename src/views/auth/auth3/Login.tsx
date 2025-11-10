'use client';

import { ReactNode, useState } from 'react';

// NEXT
import Link from 'next/link';
import Image from 'next/image';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Radio from '@mui/material/Radio';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';

// THIRD - PARTY
import OtpInput from 'react18-input-otp';

// PROJECT IMPORTS
import AuthCard from 'sections/auth/AuthCard';
import Logo from 'components/logo';
import AuthSocButton from 'sections/auth/AuthSocButton';
import AuthWrapper3 from 'sections/auth/AuthWrapper3';

// ASSETS
import { Home3, User } from 'iconsax-react';
const imgSms = '/assets/images/auth/sms.svg';
const imgSmsLight = '/assets/images/auth/smsLight.svg';
const imgFacebook = '/assets/images/auth/facebook.svg';
const imgTwitter = '/assets/images/auth/twitter.svg';
const imgGoogle = '/assets/images/auth/google.svg';

// TYPES
import { ThemeMode } from 'types/config';

const steps = ['1', '2', '3', '4', '5'];

interface StepWrapperProps {
  children?: ReactNode;
  index: number;
  value: number;
}

function StepWrapper({ children, value, index, ...other }: StepWrapperProps) {
  return (
    <div aria-labelledby={`simple-tab-${index}`} hidden={value !== index} id={`simple-tabpanel-${index}`} role="tabpanel" {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

// ================================|| LOGIN ||================================ //

const Login3Page = () => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [skipped, setSkipped] = useState(new Set<number>());
  const [selectedValue, setSelectedValue] = useState('Personal');
  const [otp, setOtp] = useState<string>();

  const borderColor = theme.palette.mode === ThemeMode.DARK ? theme.palette.secondary[200] : theme.palette.secondary.light;

  const isStepSkipped = (step: number) => skipped.has(step);

  const handleNext = () => {
    let newSkipped = skipped;
    if (isStepSkipped(activeStep)) {
      newSkipped = new Set(newSkipped.values());
      newSkipped.delete(activeStep);
    }

    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    setSkipped(newSkipped);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedValue(event.target.value);
  };
  return (
    <AuthWrapper3>
      <Grid container spacing={3} sx={{ minHeight: '100%', alignContent: 'space-between' }}>
        <Grid item xs={12}>
          <Stack alignItems="center" direction="row" justifyContent="space-between">
            <Logo />
            <Typography sx={{ fontWeight: 500, color: theme.palette.text.secondary }} variant="h5">
              Step
              <Typography
                sx={{ fontWeight: 600, color: theme.palette.text.primary, display: 'inline-block', margin: '0 5px' }}
                variant="h5"
              >
                {activeStep + 1}
              </Typography>
              to {steps.length}
            </Typography>
          </Stack>
        </Grid>
        <Grid item sx={{ '& > div': { margin: '24px auto' } }} xs={12}>
          <AuthCard border={false}>
            {activeStep === steps.length ? (
              <>
                <Alert sx={{ my: 3 }}>All steps completed - you can now Login</Alert>
                <Button color="primary" component={Link} fullWidth href={''} variant="contained">
                  Login
                </Button>
              </>
            ) : (
              <>
                <StepWrapper index={0} value={activeStep}>
                  <Grid container spacing={3}>
                    <Grid item sx={{ textAlign: 'center' }} xs={12}>
                      <Grid container spacing={1}>
                        <Grid item xs={12}>
                          <Typography variant="h3">Welcome to the Able Pro</Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography>Sign up or login with your work email.</Typography>
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid item xs={12}>
                      <Grid container spacing={1}>
                        <Grid item xs={12}>
                          <AuthSocButton onClick={handleNext}>
                            <Stack alignItems="center" direction="row" spacing={1}>
                              <Image alt="SMS" height={16} src={theme.palette.mode === ThemeMode.DARK ? imgSmsLight : imgSms} width={16} />
                              <Typography>Continue with work email</Typography>
                            </Stack>
                          </AuthSocButton>
                        </Grid>
                        <Grid item xs={12}>
                          <AuthSocButton>
                            <Stack alignItems="center" direction="row" spacing={1}>
                              <Image alt="Facebook" height={16} src={imgFacebook} width={16} />
                              <Typography>Sign In with Facebook</Typography>
                            </Stack>
                          </AuthSocButton>
                        </Grid>
                        <Grid item xs={12}>
                          <AuthSocButton>
                            <Stack alignItems="center" direction="row" spacing={1}>
                              <Image alt="Twitter" height={16} src={imgTwitter} width={16} />
                              <Typography>Sign In with Twitter</Typography>
                            </Stack>
                          </AuthSocButton>
                        </Grid>
                        <Grid item xs={12}>
                          <AuthSocButton>
                            <Stack alignItems="center" direction="row" spacing={1}>
                              <Image alt="Google" height={16} src={imgGoogle} width={16} />
                              <Typography>Sign In with Google</Typography>
                            </Stack>
                          </AuthSocButton>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </StepWrapper>
                <StepWrapper index={1} value={activeStep}>
                  <Grid container spacing={3}>
                    <Grid item sx={{ textAlign: 'center' }} xs={12}>
                      <Stack spacing={1}>
                        <Typography variant="h3">Welcome to the Able Pro</Typography>
                        <Typography>Sign up or login with your work email.</Typography>
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      <Stack spacing={3}>
                        <Stack spacing={1}>
                          <InputLabel htmlFor="email-login">Enter your work email to continue</InputLabel>
                          <OutlinedInput fullWidth id="email-login" name="email" placeholder="Enter email address" type="email" />
                        </Stack>
                        <Stack direction="row" spacing={1}>
                          <Button color="secondary" fullWidth onClick={handleBack} variant="outlined">
                            Back
                          </Button>
                          <Button color="primary" fullWidth onClick={handleNext} variant="contained">
                            Continue
                          </Button>
                        </Stack>
                      </Stack>
                    </Grid>
                  </Grid>
                </StepWrapper>
                <StepWrapper index={2} value={activeStep}>
                  <Grid container spacing={3}>
                    <Grid item sx={{ textAlign: 'center' }} xs={12}>
                      <Stack spacing={1}>
                        <Typography variant="h3">What’s your purpose for use Able</Typography>
                        <Typography>Your setup experience will be streamlined accordingly</Typography>
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      <Grid
                        container
                        spacing={2}
                        sx={{
                          '& .MuiFormLabel-root': {
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: 180,
                            width: '100%',
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 1
                          },
                          '& .MuiRadio-root.Mui-checked + .MuiFormLabel-root': {
                            boxShadow: `0 0 0 1px ${theme.palette.primary.main}, 0px 8px 24px rgba(27, 46, 94, 0.12)`,
                            borderColor: theme.palette.primary.main,
                            color: theme.palette.primary.main,
                            bgcolor: theme.palette.primary.lighter
                          }
                        }}
                      >
                        <Grid item sm={6}>
                          <Radio
                            checked={selectedValue === 'Personal'}
                            id="radioPersonal"
                            inputProps={{ 'aria-label': 'A' }}
                            name="radio-buttons"
                            onChange={handleChange}
                            sx={{ display: 'none' }}
                            value="Personal"
                          />
                          <InputLabel htmlFor="radioPersonal" sx={{ ml: '0 !im' }}>
                            <User size={48} variant="Bulk" />
                            <Typography sx={{ mt: 1 }} variant="h5">
                              Personal
                            </Typography>
                          </InputLabel>
                        </Grid>
                        <Grid item sm={6}>
                          <Radio
                            checked={selectedValue === 'Business'}
                            id="radioBusiness"
                            inputProps={{ 'aria-label': 'B' }}
                            name="radio-buttons"
                            onChange={handleChange}
                            sx={{ display: 'none' }}
                            value="Business"
                          />
                          <InputLabel htmlFor="radioBusiness">
                            <Home3 size={48} variant="Bulk" />
                            <Typography sx={{ mt: 1 }} variant="h5">
                              Business
                            </Typography>
                          </InputLabel>
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid item xs={12}>
                      <Stack direction="row" spacing={1}>
                        <Button color="secondary" fullWidth onClick={handleBack} variant="outlined">
                          Back
                        </Button>
                        <Button color="primary" fullWidth onClick={handleNext} variant="contained">
                          Continue
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>
                </StepWrapper>
                <StepWrapper index={3} value={activeStep}>
                  <Grid container spacing={3}>
                    <Grid item sx={{ textAlign: 'center' }} xs={12}>
                      <Stack spacing={1}>
                        <Typography variant="h3">Tell us About Yourself</Typography>
                        <Typography>Tell us a bit about yourself</Typography>
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      <Grid container spacing={3}>
                        <Grid item sm={6}>
                          <Stack spacing={1}>
                            <InputLabel htmlFor="First-name">First name</InputLabel>
                            <OutlinedInput fullWidth id="First-name" placeholder="First name" type="text" />
                          </Stack>
                        </Grid>
                        <Grid item sm={6}>
                          <Stack spacing={1}>
                            <InputLabel htmlFor="Last-name">Last name</InputLabel>
                            <OutlinedInput fullWidth id="Last-name" placeholder="Last name" type="text" />
                          </Stack>
                        </Grid>
                        <Grid item sm={12}>
                          <Stack spacing={1}>
                            <InputLabel htmlFor="email-login1">Email id</InputLabel>
                            <OutlinedInput fullWidth id="email-login1" name="email" placeholder="Email id" type="email" />
                          </Stack>
                        </Grid>
                        <Grid item sm={12}>
                          <Stack spacing={1}>
                            <InputLabel htmlFor="Password">Password</InputLabel>
                            <OutlinedInput fullWidth id="Password" placeholder="Password" type="password" />
                          </Stack>
                        </Grid>
                        <Grid item sm={12}>
                          <Stack spacing={1}>
                            <InputLabel htmlFor="Confirm-Password">Confirm Password</InputLabel>
                            <OutlinedInput fullWidth id="Confirm-Password" placeholder="Confirm Password" type="password" />
                          </Stack>
                        </Grid>
                        <Grid item sm={12}>
                          <Stack direction="row" spacing={1}>
                            <Button color="secondary" fullWidth onClick={handleBack} variant="outlined">
                              Back
                            </Button>
                            <Button color="primary" fullWidth onClick={handleNext} variant="contained">
                              Continue
                            </Button>
                          </Stack>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </StepWrapper>
                <StepWrapper index={4} value={activeStep}>
                  <Grid container spacing={3}>
                    <Grid item sx={{ textAlign: 'center' }} xs={12}>
                      <Stack spacing={1}>
                        <Typography variant="h3">Please confirm your email id</Typography>
                        <Typography>Lorem Ipsum is simply dummy text of the printing and typesetting industry of Lorem Ipsum.</Typography>
                      </Stack>
                    </Grid>
                    <Grid item xs={12}>
                      <Stack spacing={3}>
                        <OtpInput
                          containerStyle={{ justifyContent: 'space-between' }}
                          focusStyle={{
                            outline: 'none',
                            boxShadow: theme.customShadows.primary,
                            border: `1px solid ${theme.palette.primary.main}`
                          }}
                          inputStyle={{
                            width: '100%',
                            margin: '8px',
                            padding: '10px',
                            border: `1px solid ${borderColor}`,
                            borderRadius: 4,
                            ':hover': {
                              borderColor: theme.palette.primary.main
                            }
                          }}
                          numInputs={4}
                          onChange={(otp: string) => setOtp(otp)}
                          value={otp}
                        />
                        <Stack direction="row" spacing={1}>
                          <Button color="secondary" fullWidth onClick={handleBack} variant="outlined">
                            Back
                          </Button>
                          <Button color="primary" fullWidth onClick={handleNext} variant="contained">
                            Continue
                          </Button>
                        </Stack>
                      </Stack>
                    </Grid>
                  </Grid>
                </StepWrapper>
              </>
            )}
          </AuthCard>
        </Grid>
        <Grid item xs={12}>
          <Stack alignItems="baseline" direction="row" justifyContent="center" sx={{ mb: { xs: -0.5, sm: 0.5 } }}>
            <Typography align="center">
              By signing up, you confirm to have read Able pro
              <Typography color="primary" component={Link} href={'#'} sx={{ textDecoration: 'none', px: 0.5 }}>
                Privacy Policy
              </Typography>
              and agree to the
              <Typography color="primary" component={Link} href={'#'} sx={{ textDecoration: 'none', pl: 0.5 }}>
                Terms of Service
              </Typography>
              .
            </Typography>
          </Stack>
        </Grid>
      </Grid>
    </AuthWrapper3>
  );
};

export default Login3Page;
