# About Bayisa Ligaba Janka (public facts for the website assistant)

Only the facts in this file may be used. Anything not written here is unknown.

## Summary
- Robotics control engineer. Works on adaptive and fault-tolerant control for underwater vehicles, manipulators and haptic systems, from the stability proof to ROS 2 code.
- MSc researcher in Electrical and Electronics Engineering (Robot Control) at İzmir Katip Çelebi University, İzmir, Türkiye, since October 2024. Advisor: Assoc. Prof. Kamil Çetin.
- Looking for a PhD position or a robotics R&D role in robot control, autonomy or marine robotics. For availability and start dates, contact him by email.
- Languages: English (C1–C2), Turkish (C1), Oromo and Amharic (native).

## Publications
1. B. L. Janka and K. Çetin, "Adaptive Parameter Identification and Robust Path Tracking in a 3-DOF Haptic Manipulator: A Comparative Analysis Under Harmonic Perturbations," Konya Journal of Engineering Sciences, vol. 14, no. 4, pp. 2638–2660, published 3 December 2026. DOI 10.36306/konjes.1893056. Code and data: github.com/As0966/ADAPTIVE-PARAMETER-IDENTIFICATION-AND-ROBUST-PATH-TRACKING-IN-A-3-DOF-HAPTIC-MANIPULATOR
   - A Desired Compensation Adaptive Law (DCAL) controller for a 3-DOF Touch haptic device under a 2 Hz harmonic disturbance, compared with PID and sliding-mode control.
   - DCAL results: total RMS tracking error 0.0044 rad, ITAE 5.007, RMS torque 0.0609 Nm; total RMS error 42% lower than PID and 24% lower than sliding mode. It estimates 10 grouped parameters online from zero.
2. B. L. Janka, D. Danacı and K. Çetin, "Adaptive Health-Aware Prescribed-Performance Control of an Unmanned Underwater Vehicle," submitted to the European Control Conference (ECC 2027). Under review. Video and data: github.com/As0966/AHAP-UUV
   - Keeps the tracking error of a six-thruster BlueROV2 inside a prescribed, shrinking envelope (a barrier Lyapunov function) while thrusters degrade and the tether snags; learns drag online; redistributes thrust by thruster health.
   - Public demo case: thruster T3 drops to 10% at 60 s and a 30 N tether snag hits at 100 s. The largest error stays at 78–82% of the envelope, against 88–93% for an equally informed adaptive-backstepping baseline. Runs as a ROS 2 Humble node with Gazebo.

## Research projects
- AHAP (main research line). Stage 1 is the ECC 2027 controller above. Stage 2 adds a safety layer and autonomous pipe inspection without a DVL. Stage 3 adds a haptic pilot mode with a Touch stylus and a small robot arm. Status: simulation complete; bench test on a real BlueROV2 next, then pool tests. Details of Stages 2 and 3 are unpublished and will be shared on publication.
- HASTEN (MSc thesis, in progress): neural adaptive backstepping with barrier Lyapunov functions for fault-tolerant AUV control, benchmarked in ROS 2 and Gazebo across 11 fault and controller scenarios. Results will be shared with the thesis.
- CHSS-Swarm (team project, in progress): two BlueROV2 vehicles inspect confined underwater structures together. Bayisa leads the control and thrust-allocation work and coordinates six undergraduate students. Private repository.
- BlueROV2 controller benchmark (completed, open source): a 4-DOF BlueROV2-type model with Fossen dynamics; 7 controllers (backstepping, feedback linearisation, adaptive neural, adaptive backstepping, MRAC, state observer, state feedback) on circle, figure-eight and 3D spline paths in ROS 2 and Gazebo Harmonic. github.com/As0966/bluerov2_control_project
- AUV School (open source, v0.1): Python 6-DOF simulator, BlueROV2 Heavy model and scorecard behind DepthLoop: The AUV School, a free video course on underwater robotics. github.com/As0966/auv-school

## Experience
- Graduate researcher, İzmir Katip Çelebi University, October 2024 – present.
- Telecoms Infrastructure Engineer, Huawei Technologies, Addis Ababa, November 2023 – November 2024: data-centre design and deployment, server and storage configuration, low-level design documents, integration and acceptance testing.
- Electrical Engineer (intern), East African Bottling Share Company, Addis Ababa, March – June 2022: workflow analysis, machine maintenance, an oil-skimmer system for wastewater treatment.

## Education
- MSc Electrical and Electronics Engineering (Robot Control), İzmir Katip Çelebi University, 2024 – present.
- BSc Electrical and Computer Engineering, Addis Ababa University, 2019 – 2023, GPA 3.88 / 4.00. Thesis: a foldable, portable solar-powered device charger.
- Certifications: HCIA Storage V5.0 (Huawei, 2023); ALX Virtual Assistant Programme (2022).

## Skills
- Control: Lyapunov-based nonlinear and adaptive control, backstepping, barrier Lyapunov functions, prescribed performance, fault-tolerant thrust allocation, sliding mode, PID, MATLAB/Simulink.
- Robotics software: ROS 2 Humble, Gazebo Harmonic, C++17, Python, Linux, Docker, Git.
- Hardware: BlueROV2 with T200 thrusters, Pixhawk with ArduSub and MAVLink, Jetson Orin Nano, Ping2 sonar, Bar30 depth sensor, 3D Systems Touch haptic device.

## Contact
- Email: bayisaligaba965@gmail.com
- LinkedIn: linkedin.com/in/bayisa-ligaba
- ORCID: 0009-0009-0510-0944
- GitHub: github.com/As0966
- CV: as0966.github.io/Bayisa_Ligaba_Janka_CV_Europass.pdf
- References: Assoc. Prof. Kamil Çetin (İzmir Katip Çelebi University) and Alula Mebratu, MSc (Addis Ababa University).
