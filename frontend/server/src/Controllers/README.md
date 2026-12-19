- [ACL](#acl)
  - [`/api/aCL/userOwnedAclReport/`](#apiacluserownedaclreport)
- [Admin](#admin)
  - [`/api/admin/getCronRun/`](#apiadmingetcronrun)
  - [`/api/admin/getCrons/`](#apiadmingetcrons)
  - [`/api/admin/getMaintenanceMode/`](#apiadmingetmaintenancemode)
  - [`/api/admin/getRoleAssignments/`](#apiadmingetroleassignments)
  - [`/api/admin/getRoleDetails/`](#apiadmingetroledetails)
  - [`/api/admin/getRoles/`](#apiadmingetroles)
  - [`/api/admin/getSystemSettings/`](#apiadmingetsystemsettings)
  - [`/api/admin/platformReportStats/`](#apiadminplatformreportstats)
  - [`/api/admin/rerunCron/`](#apiadminreruncron)
  - [`/api/admin/searchSchoolsForReview/`](#apiadminsearchschoolsforreview)
  - [`/api/admin/setCronJobEnabled/`](#apiadminsetcronjobenabled)
  - [`/api/admin/setMaintenanceMode/`](#apiadminsetmaintenancemode)
  - [`/api/admin/updateSystemSettings/`](#apiadminupdatesystemsettings)
- [AiEditorial](#aieditorial)
  - [`/api/aiEditorial/generate/`](#apiaieditorialgenerate)
  - [`/api/aiEditorial/review/`](#apiaieditorialreview)
  - [`/api/aiEditorial/status/`](#apiaieditorialstatus)
  - [`/api/aiEditorial/updateJob/`](#apiaieditorialupdatejob)
- [Authorization](#authorization)
  - [`/api/authorization/problem/`](#apiauthorizationproblem)
- [Badge](#badge)
  - [`/api/badge/badgeDetails/`](#apibadgebadgedetails)
  - [`/api/badge/list/`](#apibadgelist)
  - [`/api/badge/myBadgeAssignationTime/`](#apibadgemybadgeassignationtime)
  - [`/api/badge/myList/`](#apibadgemylist)
  - [`/api/badge/userList/`](#apibadgeuserlist)
- [CarouselItems](#carouselitems)
  - [`/api/carouselItems/create/`](#apicarouselitemscreate)
  - [`/api/carouselItems/delete/`](#apicarouselitemsdelete)
  - [`/api/carouselItems/list/`](#apicarouselitemslist)
  - [`/api/carouselItems/update/`](#apicarouselitemsupdate)
- [Certificate](#certificate)
  - [`/api/certificate/generateContestCertificates/`](#apicertificategeneratecontestcertificates)
  - [`/api/certificate/getCertificatePdf/`](#apicertificategetcertificatepdf)
  - [`/api/certificate/getUserCertificates/`](#apicertificategetusercertificates)
  - [`/api/certificate/validateCertificate/`](#apicertificatevalidatecertificate)
- [Clarification](#clarification)
  - [`/api/clarification/create/`](#apiclarificationcreate)
  - [`/api/clarification/details/`](#apiclarificationdetails)
  - [`/api/clarification/update/`](#apiclarificationupdate)
- [Contest](#contest)
  - [`/api/contest/activityReport/`](#apicontestactivityreport)
  - [`/api/contest/addAdmin/`](#apicontestaddadmin)
  - [`/api/contest/addGroup/`](#apicontestaddgroup)
  - [`/api/contest/addGroupAdmin/`](#apicontestaddgroupadmin)
  - [`/api/contest/addProblem/`](#apicontestaddproblem)
  - [`/api/contest/addUser/`](#apicontestadduser)
  - [`/api/contest/adminDetails/`](#apicontestadmindetails)
  - [`/api/contest/adminList/`](#apicontestadminlist)
  - [`/api/contest/admins/`](#apicontestadmins)
  - [`/api/contest/arbitrateRequest/`](#apicontestarbitraterequest)
  - [`/api/contest/archive/`](#apicontestarchive)
  - [`/api/contest/clarifications/`](#apicontestclarifications)
  - [`/api/contest/clone/`](#apicontestclone)
  - [`/api/contest/contestants/`](#apicontestcontestants)
  - [`/api/contest/create/`](#apicontestcreate)
  - [`/api/contest/createVirtual/`](#apicontestcreatevirtual)
  - [`/api/contest/details/`](#apicontestdetails)
  - [`/api/contest/getNumberOfContestants/`](#apicontestgetnumberofcontestants)
  - [`/api/contest/list/`](#apicontestlist)
  - [`/api/contest/listAllTabs/`](#apicontestlistalltabs)
  - [`/api/contest/listParticipating/`](#apicontestlistparticipating)
  - [`/api/contest/myList/`](#apicontestmylist)
  - [`/api/contest/open/`](#apicontestopen)
  - [`/api/contest/problemChangeLogs/`](#apicontestproblemchangelogs)
  - [`/api/contest/problemClarifications/`](#apicontestproblemclarifications)
  - [`/api/contest/problems/`](#apicontestproblems)
  - [`/api/contest/publicDetails/`](#apicontestpublicdetails)
  - [`/api/contest/registerForContest/`](#apicontestregisterforcontest)
  - [`/api/contest/removeAdmin/`](#apicontestremoveadmin)
  - [`/api/contest/removeGroup/`](#apicontestremovegroup)
  - [`/api/contest/removeGroupAdmin/`](#apicontestremovegroupadmin)
  - [`/api/contest/removeProblem/`](#apicontestremoveproblem)
  - [`/api/contest/removeUser/`](#apicontestremoveuser)
  - [`/api/contest/replaceTeamsGroup/`](#apicontestreplaceteamsgroup)
  - [`/api/contest/report/`](#apicontestreport)
  - [`/api/contest/requests/`](#apicontestrequests)
  - [`/api/contest/role/`](#apicontestrole)
  - [`/api/contest/runs/`](#apicontestruns)
  - [`/api/contest/runsDiff/`](#apicontestrunsdiff)
  - [`/api/contest/scoreboard/`](#apicontestscoreboard)
  - [`/api/contest/scoreboardEvents/`](#apicontestscoreboardevents)
  - [`/api/contest/scoreboardMerge/`](#apicontestscoreboardmerge)
  - [`/api/contest/searchUsers/`](#apicontestsearchusers)
  - [`/api/contest/setRecommended/`](#apicontestsetrecommended)
  - [`/api/contest/stats/`](#apiconteststats)
  - [`/api/contest/update/`](#apicontestupdate)
  - [`/api/contest/updateEndTimeForIdentity/`](#apicontestupdateendtimeforidentity)
  - [`/api/contest/users/`](#apicontestusers)
- [Course](#course)
  - [`/api/course/activityReport/`](#apicourseactivityreport)
  - [`/api/course/addAdmin/`](#apicourseaddadmin)
  - [`/api/course/addGroupAdmin/`](#apicourseaddgroupadmin)
  - [`/api/course/addGroupTeachingAssistant/`](#apicourseaddgroupteachingassistant)
  - [`/api/course/addProblem/`](#apicourseaddproblem)
  - [`/api/course/addStudent/`](#apicourseaddstudent)
  - [`/api/course/addTeachingAssistant/`](#apicourseaddteachingassistant)
  - [`/api/course/adminDetails/`](#apicourseadmindetails)
  - [`/api/course/admins/`](#apicourseadmins)
  - [`/api/course/arbitrateRequest/`](#apicoursearbitraterequest)
  - [`/api/course/archive/`](#apicoursearchive)
  - [`/api/course/assignmentDetails/`](#apicourseassignmentdetails)
  - [`/api/course/assignmentScoreboard/`](#apicourseassignmentscoreboard)
  - [`/api/course/assignmentScoreboardEvents/`](#apicourseassignmentscoreboardevents)
  - [`/api/course/clarifications/`](#apicourseclarifications)
  - [`/api/course/clone/`](#apicourseclone)
  - [`/api/course/create/`](#apicoursecreate)
  - [`/api/course/createAssignment/`](#apicoursecreateassignment)
  - [`/api/course/details/`](#apicoursedetails)
  - [`/api/course/generateTokenForCloneCourse/`](#apicoursegeneratetokenforclonecourse)
  - [`/api/course/getProblemUsers/`](#apicoursegetproblemusers)
  - [`/api/course/introDetails/`](#apicourseintrodetails)
  - [`/api/course/listAssignments/`](#apicourselistassignments)
  - [`/api/course/listSolvedProblems/`](#apicourselistsolvedproblems)
  - [`/api/course/listStudents/`](#apicourseliststudents)
  - [`/api/course/listUnsolvedProblems/`](#apicourselistunsolvedproblems)
  - [`/api/course/myProgress/`](#apicoursemyprogress)
  - [`/api/course/problemClarifications/`](#apicourseproblemclarifications)
  - [`/api/course/registerForCourse/`](#apicourseregisterforcourse)
  - [`/api/course/removeAdmin/`](#apicourseremoveadmin)
  - [`/api/course/removeAssignment/`](#apicourseremoveassignment)
  - [`/api/course/removeGroupAdmin/`](#apicourseremovegroupadmin)
  - [`/api/course/removeGroupTeachingAssistant/`](#apicourseremovegroupteachingassistant)
  - [`/api/course/removeProblem/`](#apicourseremoveproblem)
  - [`/api/course/removeStudent/`](#apicourseremovestudent)
  - [`/api/course/removeTeachingAssistant/`](#apicourseremoveteachingassistant)
  - [`/api/course/requestFeedback/`](#apicourserequestfeedback)
  - [`/api/course/requests/`](#apicourserequests)
  - [`/api/course/runs/`](#apicourseruns)
  - [`/api/course/searchUsers/`](#apicoursesearchusers)
  - [`/api/course/studentProgress/`](#apicoursestudentprogress)
  - [`/api/course/studentsProgress/`](#apicoursestudentsprogress)
  - [`/api/course/toggleTeachingAssistant/`](#apicoursetoggleteachingassistant)
  - [`/api/course/update/`](#apicourseupdate)
  - [`/api/course/updateAssignment/`](#apicourseupdateassignment)
  - [`/api/course/updateAssignmentsOrder/`](#apicourseupdateassignmentsorder)
  - [`/api/course/updateProblemsOrder/`](#apicourseupdateproblemsorder)
- [GSoC](#gsoc)
  - [`/api/gSoC/createEdition/`](#apigsoccreateedition)
  - [`/api/gSoC/createIdea/`](#apigsoccreateidea)
  - [`/api/gSoC/deleteIdea/`](#apigsocdeleteidea)
  - [`/api/gSoC/listEditions/`](#apigsoclisteditions)
  - [`/api/gSoC/listIdeas/`](#apigsoclistideas)
  - [`/api/gSoC/updateEdition/`](#apigsocupdateedition)
  - [`/api/gSoC/updateIdea/`](#apigsocupdateidea)
- [Grader](#grader)
  - [`/api/grader/status/`](#apigraderstatus)
- [Group](#group)
  - [`/api/group/addUser/`](#apigroupadduser)
  - [`/api/group/create/`](#apigroupcreate)
  - [`/api/group/createScoreboard/`](#apigroupcreatescoreboard)
  - [`/api/group/details/`](#apigroupdetails)
  - [`/api/group/list/`](#apigrouplist)
  - [`/api/group/members/`](#apigroupmembers)
  - [`/api/group/myList/`](#apigroupmylist)
  - [`/api/group/removeUser/`](#apigroupremoveuser)
  - [`/api/group/update/`](#apigroupupdate)
- [GroupScoreboard](#groupscoreboard)
  - [`/api/groupScoreboard/addContest/`](#apigroupscoreboardaddcontest)
  - [`/api/groupScoreboard/details/`](#apigroupscoreboarddetails)
  - [`/api/groupScoreboard/list/`](#apigroupscoreboardlist)
  - [`/api/groupScoreboard/removeContest/`](#apigroupscoreboardremovecontest)
- [Identity](#identity)
  - [`/api/identity/bulkCreate/`](#apiidentitybulkcreate)
  - [`/api/identity/bulkCreateForTeams/`](#apiidentitybulkcreateforteams)
  - [`/api/identity/changePassword/`](#apiidentitychangepassword)
  - [`/api/identity/create/`](#apiidentitycreate)
  - [`/api/identity/selectIdentity/`](#apiidentityselectidentity)
  - [`/api/identity/update/`](#apiidentityupdate)
  - [`/api/identity/updateIdentityTeam/`](#apiidentityupdateidentityteam)
- [Notification](#notification)
  - [`/api/notification/myList/`](#apinotificationmylist)
  - [`/api/notification/readNotifications/`](#apinotificationreadnotifications)
- [Problem](#problem)
  - [`/api/problem/addAdmin/`](#apiproblemaddadmin)
  - [`/api/problem/addGroupAdmin/`](#apiproblemaddgroupadmin)
  - [`/api/problem/addTag/`](#apiproblemaddtag)
  - [`/api/problem/adminList/`](#apiproblemadminlist)
  - [`/api/problem/admins/`](#apiproblemadmins)
  - [`/api/problem/bestScore/`](#apiproblembestscore)
  - [`/api/problem/clarifications/`](#apiproblemclarifications)
  - [`/api/problem/convertZipToCdp/`](#apiproblemconvertziptocdp)
  - [`/api/problem/create/`](#apiproblemcreate)
  - [`/api/problem/delete/`](#apiproblemdelete)
  - [`/api/problem/details/`](#apiproblemdetails)
  - [`/api/problem/list/`](#apiproblemlist)
  - [`/api/problem/listForTypeahead/`](#apiproblemlistfortypeahead)
  - [`/api/problem/myList/`](#apiproblemmylist)
  - [`/api/problem/randomKarelProblem/`](#apiproblemrandomkarelproblem)
  - [`/api/problem/randomLanguageProblem/`](#apiproblemrandomlanguageproblem)
  - [`/api/problem/rejudge/`](#apiproblemrejudge)
  - [`/api/problem/removeAdmin/`](#apiproblemremoveadmin)
  - [`/api/problem/removeGroupAdmin/`](#apiproblemremovegroupadmin)
  - [`/api/problem/removeTag/`](#apiproblemremovetag)
  - [`/api/problem/runs/`](#apiproblemruns)
  - [`/api/problem/runsDiff/`](#apiproblemrunsdiff)
  - [`/api/problem/selectVersion/`](#apiproblemselectversion)
  - [`/api/problem/solution/`](#apiproblemsolution)
  - [`/api/problem/stats/`](#apiproblemstats)
  - [`/api/problem/tags/`](#apiproblemtags)
  - [`/api/problem/update/`](#apiproblemupdate)
  - [`/api/problem/updateProblemLevel/`](#apiproblemupdateproblemlevel)
  - [`/api/problem/updateSolution/`](#apiproblemupdatesolution)
  - [`/api/problem/updateStatement/`](#apiproblemupdatestatement)
  - [`/api/problem/versions/`](#apiproblemversions)
- [ProblemBookmark](#problembookmark)
  - [`/api/problemBookmark/exists/`](#apiproblembookmarkexists)
  - [`/api/problemBookmark/list/`](#apiproblembookmarklist)
  - [`/api/problemBookmark/toggle/`](#apiproblembookmarktoggle)
- [ProblemForfeited](#problemforfeited)
  - [`/api/problemForfeited/getCounts/`](#apiproblemforfeitedgetcounts)
- [Problemset](#problemset)
  - [`/api/problemset/details/`](#apiproblemsetdetails)
  - [`/api/problemset/scoreboard/`](#apiproblemsetscoreboard)
  - [`/api/problemset/scoreboardEvents/`](#apiproblemsetscoreboardevents)
- [QualityNomination](#qualitynomination)
  - [`/api/qualityNomination/create/`](#apiqualitynominationcreate)
  - [`/api/qualityNomination/details/`](#apiqualitynominationdetails)
  - [`/api/qualityNomination/list/`](#apiqualitynominationlist)
  - [`/api/qualityNomination/myAssignedList/`](#apiqualitynominationmyassignedlist)
  - [`/api/qualityNomination/myList/`](#apiqualitynominationmylist)
  - [`/api/qualityNomination/resolve/`](#apiqualitynominationresolve)
- [Reset](#reset)
  - [`/api/reset/create/`](#apiresetcreate)
  - [`/api/reset/generateToken/`](#apiresetgeneratetoken)
  - [`/api/reset/update/`](#apiresetupdate)
- [Run](#run)
  - [`/api/run/counts/`](#apiruncounts)
  - [`/api/run/create/`](#apiruncreate)
  - [`/api/run/details/`](#apirundetails)
  - [`/api/run/disqualify/`](#apirundisqualify)
  - [`/api/run/execute/`](#apirunexecute)
  - [`/api/run/executeForIDE/`](#apirunexecuteforide)
  - [`/api/run/getSubmissionFeedback/`](#apirungetsubmissionfeedback)
  - [`/api/run/list/`](#apirunlist)
  - [`/api/run/rejudge/`](#apirunrejudge)
  - [`/api/run/requalify/`](#apirunrequalify)
  - [`/api/run/source/`](#apirunsource)
  - [`/api/run/status/`](#apirunstatus)
- [School](#school)
  - [`/api/school/create/`](#apischoolcreate)
  - [`/api/school/list/`](#apischoollist)
  - [`/api/school/selectSchoolOfTheMonth/`](#apischoolselectschoolofthemonth)
- [Scoreboard](#scoreboard)
  - [`/api/scoreboard/refresh/`](#apiscoreboardrefresh)
- [Session](#session)
  - [`/api/session/currentSession/`](#apisessioncurrentsession)
- [Submission](#submission)
  - [`/api/submission/list/`](#apisubmissionlist)
  - [`/api/submission/setFeedback/`](#apisubmissionsetfeedback)
  - [`/api/submission/setFeedbackList/`](#apisubmissionsetfeedbacklist)
- [Tag](#tag)
  - [`/api/tag/frequentTags/`](#apitagfrequenttags)
  - [`/api/tag/list/`](#apitaglist)
- [TeamsGroup](#teamsgroup)
  - [`/api/teamsGroup/addMembers/`](#apiteamsgroupaddmembers)
  - [`/api/teamsGroup/create/`](#apiteamsgroupcreate)
  - [`/api/teamsGroup/details/`](#apiteamsgroupdetails)
  - [`/api/teamsGroup/list/`](#apiteamsgrouplist)
  - [`/api/teamsGroup/removeMember/`](#apiteamsgroupremovemember)
  - [`/api/teamsGroup/removeTeam/`](#apiteamsgroupremoveteam)
  - [`/api/teamsGroup/teams/`](#apiteamsgroupteams)
  - [`/api/teamsGroup/teamsMembers/`](#apiteamsgroupteamsmembers)
  - [`/api/teamsGroup/update/`](#apiteamsgroupupdate)
- [Time](#time)
  - [`/api/time/get/`](#apitimeget)
- [User](#user)
  - [`/api/user/acceptPrivacyPolicy/`](#apiuseracceptprivacypolicy)
  - [`/api/user/addExperiment/`](#apiuseraddexperiment)
  - [`/api/user/addGroup/`](#apiuseraddgroup)
  - [`/api/user/addRole/`](#apiuseraddrole)
  - [`/api/user/associateIdentity/`](#apiuserassociateidentity)
  - [`/api/user/changePassword/`](#apiuserchangepassword)
  - [`/api/user/coderOfTheMonth/`](#apiusercoderofthemonth)
  - [`/api/user/coderOfTheMonthList/`](#apiusercoderofthemonthlist)
  - [`/api/user/compare/`](#apiusercompare)
  - [`/api/user/contestStats/`](#apiuserconteststats)
  - [`/api/user/create/`](#apiusercreate)
  - [`/api/user/createAPIToken/`](#apiusercreateapitoken)
  - [`/api/user/deleteConfirm/`](#apiuserdeleteconfirm)
  - [`/api/user/deleteRequest/`](#apiuserdeleterequest)
  - [`/api/user/extraInformation/`](#apiuserextrainformation)
  - [`/api/user/follow/`](#apiuserfollow)
  - [`/api/user/followStatus/`](#apiuserfollowstatus)
  - [`/api/user/followers/`](#apiuserfollowers)
  - [`/api/user/following/`](#apiuserfollowing)
  - [`/api/user/generateGitToken/`](#apiusergenerategittoken)
  - [`/api/user/generateOmiUsers/`](#apiusergenerateomiusers)
  - [`/api/user/lastPrivacyPolicyAccepted/`](#apiuserlastprivacypolicyaccepted)
  - [`/api/user/list/`](#apiuserlist)
  - [`/api/user/listAPITokens/`](#apiuserlistapitokens)
  - [`/api/user/listAssociatedIdentities/`](#apiuserlistassociatedidentities)
  - [`/api/user/listUnsolvedProblems/`](#apiuserlistunsolvedproblems)
  - [`/api/user/login/`](#apiuserlogin)
  - [`/api/user/mailingListBackfill/`](#apiusermailinglistbackfill)
  - [`/api/user/problemsCreated/`](#apiuserproblemscreated)
  - [`/api/user/problemsSolved/`](#apiuserproblemssolved)
  - [`/api/user/profile/`](#apiuserprofile)
  - [`/api/user/profileStatistics/`](#apiuserprofilestatistics)
  - [`/api/user/removeExperiment/`](#apiuserremoveexperiment)
  - [`/api/user/removeGroup/`](#apiuserremovegroup)
  - [`/api/user/removeRole/`](#apiuserremoverole)
  - [`/api/user/reportReadme/`](#apiuserreportreadme)
  - [`/api/user/revokeAPIToken/`](#apiuserrevokeapitoken)
  - [`/api/user/saveReadme/`](#apiusersavereadme)
  - [`/api/user/selectCoderOfTheMonth/`](#apiuserselectcoderofthemonth)
  - [`/api/user/stats/`](#apiuserstats)
  - [`/api/user/statusVerified/`](#apiuserstatusverified)
  - [`/api/user/unfollow/`](#apiuserunfollow)
  - [`/api/user/update/`](#apiuserupdate)
  - [`/api/user/updateBasicInfo/`](#apiuserupdatebasicinfo)
  - [`/api/user/updateMainEmail/`](#apiuserupdatemainemail)
  - [`/api/user/validateFilter/`](#apiuservalidatefilter)
  - [`/api/user/verifyEmail/`](#apiuserverifyemail)

# ACL

## `/api/aCL/userOwnedAclReport/`

### Description

Returns all ACLs owned by the current user along with assigned roles for each.

### Returns

| Name   | Type                                                                                                                                                                    |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `acls` | `List[{ acl_id: number; alias: string; type: string; users: { role_description: string; role_id: number; role_name: string; user_id: number; username: string; }[]; }]` |

# Admin

Admin Controller

## `/api/admin/getCronRun/`

### Description

Returns the detail of a single cron run.

### Parameters

| Name     | Type  | Description | Required |
| -------- | ----- | ----------- | -------- |
| `run_id` | `int` |             | ✓        |

### Returns

| Name  | Type            |
| ----- | --------------- |
| `run` | `types.CronRun` |

**`types.CronRun` fields:**

| Name               | Type                       | Required |
| ------------------ | -------------------------- | -------- |
| `duration_seconds` | `number`                   |          |
| `error_text`       | `string`                   |          |
| `finished_at`      | `Date`                     |          |
| `hostname`         | `string`                   |          |
| `name`             | `string`                   | ✓        |
| `phases`           | `List[types.CronRunPhase]` | ✓        |
| `rows_affected`    | `number`                   |          |
| `run_id`           | `number`                   | ✓        |
| `started_at`       | `Date`                     |          |
| `status`           | `string`                   | ✓        |

## `/api/admin/getCrons/`

### Description

Lists the registered cron jobs, their most recent runs, the open problem
health findings and the quality of the recommendation models.

### Returns

| Name                      | Type                                 |
| ------------------------- | ------------------------------------ |
| `jobs`                    | `List[types.CronJob]`                |
| `problemHealthFindings`   | `List[types.ProblemHealthFinding]`   |
| `recommendationModelRuns` | `List[types.RecommendationModelRun]` |
| `runs`                    | `List[types.CronRun]`                |

## `/api/admin/getMaintenanceMode/`

### Description

Get maintenance mode status

### Returns

```typescript
types.MaintenanceModeStatus;
```

## `/api/admin/getRoleAssignments/`

### Description

### Parameters

| Name              | Type           | Description | Required |
| ----------------- | -------------- | ----------- | -------- |
| `assignment_type` | `string`       |             | ✓        |
| `page`            | `int`          |             | ✓        |
| `page_size`       | `int`          |             | ✓        |
| `role`            | `string`       |             | ✓        |
| `query`           | `null\|string` |             |          |

### Returns

```typescript
types.RoleAssignmentsResponse;
```

## `/api/admin/getRoleDetails/`

### Description

### Parameters

| Name   | Type     | Description | Required |
| ------ | -------- | ----------- | -------- |
| `role` | `string` |             | ✓        |

### Returns

```typescript
types.RoleDetails;
```

## `/api/admin/getRoles/`

### Description

### Returns

| Name    | Type                      |
| ------- | ------------------------- |
| `roles` | `List[types.RoleSummary]` |

## `/api/admin/getSystemSettings/`

### Description

Gets the current system settings. Only available to system admins.

### Returns

| Name       | Type                                   |
| ---------- | -------------------------------------- |
| `settings` | `{ ephemeralGraderEnabled: boolean; }` |

## `/api/admin/platformReportStats/`

### Description

Get stats for an overall platform report.

### Parameters

| Name         | Type        | Description | Required |
| ------------ | ----------- | ----------- | -------- |
| `end_time`   | `int\|null` |             |          |
| `start_time` | `int\|null` |             |          |

### Returns

| Name     | Type                                                                                                                                                                                                     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `report` | `{ acceptedSubmissions: number; activeSchools: number; activeUsers: { [key: string]: number; }; courses: number; omiCourse: { attemptedUsers: number; completedUsers: number; passedUsers: number; }; }` |

## `/api/admin/rerunCron/`

### Description

Queues a manual rerun of a registered cron job for a worker to pick up.
`queued` is false when the job already had a rerun waiting or running.

### Parameters

| Name   | Type     | Description | Required |
| ------ | -------- | ----------- | -------- |
| `name` | `string` |             | ✓        |

### Returns

| Name     | Type      |
| -------- | --------- |
| `queued` | `boolean` |

## `/api/admin/searchSchoolsForReview/`

### Description

Searches schools by ID or name for administrative review.

### Parameters

| Name     | Type        | Description | Required |
| -------- | ----------- | ----------- | -------- |
| `query`  | `string`    |             | ✓        |
| `limit`  | `int\|null` |             |          |
| `offset` | `int\|null` |             |          |

### Returns

| Name      | Type                                                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `schools` | `List[{ country_id: string; country_name: string; name: string; school_id: number; state_id: string; state_name: string; }]` |

## `/api/admin/setCronJobEnabled/`

### Description

Enables or disables a cron job. A disabled job skips its scheduled runs
and new rerun requests for it are refused.

### Parameters

| Name      | Type     | Description | Required |
| --------- | -------- | ----------- | -------- |
| `enabled` | `bool`   |             | ✓        |
| `name`    | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/admin/setMaintenanceMode/`

### Description

Set maintenance mode

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `enabled`    | `null\|bool`   |             |          |
| `message_en` | `null\|string` |             |          |
| `message_es` | `null\|string` |             |          |
| `message_pt` | `null\|string` |             |          |
| `type`       | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/admin/updateSystemSettings/`

### Description

Updates system settings. Temporarily available to the support team.

### Parameters

| Name                       | Type         | Description | Required |
| -------------------------- | ------------ | ----------- | -------- |
| `ephemeral_grader_enabled` | `null\|bool` |             |          |

### Returns

_Nothing_

# AiEditorial

AI Editorial Controller

## `/api/aiEditorial/generate/`

### Description

Generate AI editorial for a problem

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `language`      | `string`       |             | ✓        |
| `problem_alias` | `string`       |             | ✓        |
| `auth_token`    | `null\|string` |             |          |

### Returns

| Name     | Type     |
| -------- | -------- |
| `job_id` | `string` |

## `/api/aiEditorial/review/`

### Description

Review and approve/reject an AI editorial

When approved, the editorial is published to gitserver

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `action`   | `string`       |             | ✓        |
| `job_id`   | `string`       |             | ✓        |
| `language` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/aiEditorial/status/`

### Description

Get status of an AI editorial job

### Parameters

| Name     | Type     | Description | Required |
| -------- | -------- | ----------- | -------- |
| `job_id` | `string` |             | ✓        |

### Returns

| Name  | Type                          |
| ----- | ----------------------------- |
| `job` | `types.AiEditorialJobDetails` |

**`types.AiEditorialJobDetails` fields:**

| Name                 | Type      | Required |
| -------------------- | --------- | -------- |
| `created_at`         | `Date`    | ✓        |
| `error_message`      | `string`  |          |
| `is_retriable`       | `boolean` | ✓        |
| `job_id`             | `string`  | ✓        |
| `md_en`              | `string`  |          |
| `md_es`              | `string`  |          |
| `md_pt`              | `string`  |          |
| `problem_alias`      | `string`  | ✓        |
| `status`             | `string`  | ✓        |
| `validation_verdict` | `string`  |          |

## `/api/aiEditorial/updateJob/`

### Description

Update job status and content from AI worker

This endpoint is called by the Python AI worker to update job status
and content in the database after processing completion.

### Parameters

| Name                 | Type           | Description | Required |
| -------------------- | -------------- | ----------- | -------- |
| `job_id`             | `string`       |             | ✓        |
| `status`             | `string`       |             | ✓        |
| `error_message`      | `null\|string` |             |          |
| `md_en`              | `null\|string` |             |          |
| `md_es`              | `null\|string` |             |          |
| `md_pt`              | `null\|string` |             |          |
| `validation_verdict` | `null\|string` |             |          |

### Returns

_Nothing_

# Authorization

AuthorizationController

## `/api/authorization/problem/`

### Description

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |
| `token`         | `string` |             | ✓        |
| `username`      | `mixed`  |             |          |

### Returns

| Name         | Type      |
| ------------ | --------- |
| `can_edit`   | `boolean` |
| `can_view`   | `boolean` |
| `has_solved` | `boolean` |
| `is_admin`   | `boolean` |

# Badge

BadgesController

## `/api/badge/badgeDetails/`

### Description

Returns the number of owners and the first
assignation timestamp for a certain badge

### Parameters

| Name          | Type           | Description | Required |
| ------------- | -------------- | ----------- | -------- |
| `badge_alias` | `null\|string` |             |          |

### Returns

```typescript
types.Badge;
```

## `/api/badge/list/`

### Description

Returns a list of existing badges

### Returns

```typescript
string[]
```

## `/api/badge/myBadgeAssignationTime/`

### Description

Returns a the assignation timestamp of a badge
for current user.

### Parameters

| Name          | Type           | Description | Required |
| ------------- | -------------- | ----------- | -------- |
| `badge_alias` | `null\|string` |             |          |

### Returns

| Name               | Type   |
| ------------------ | ------ |
| `assignation_time` | `Date` |

## `/api/badge/myList/`

### Description

Returns a list of badges owned by current user

### Returns

| Name     | Type                |
| -------- | ------------------- |
| `badges` | `List[types.Badge]` |

## `/api/badge/userList/`

### Description

Returns a list of badges owned by a certain user

### Parameters

| Name              | Type    | Description | Required |
| ----------------- | ------- | ----------- | -------- |
| `target_username` | `mixed` |             |          |

### Returns

| Name     | Type                |
| -------- | ------------------- |
| `badges` | `List[types.Badge]` |

# CarouselItems

CarouselItemController

## `/api/carouselItems/create/`

### Description

Create a new Carousel Item

### Parameters

| Name              | Type           | Description | Required |
| ----------------- | -------------- | ----------- | -------- |
| `button_title`    | `string`       |             | ✓        |
| `excerpt`         | `string`       |             | ✓        |
| `image_url`       | `string`       |             | ✓        |
| `is_active`       | `bool`         |             | ✓        |
| `link`            | `string`       |             | ✓        |
| `status`          | `bool`         |             | ✓        |
| `title`           | `string`       |             | ✓        |
| `expiration_date` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/carouselItems/delete/`

### Description

Delete a Carousel Item

### Parameters

| Name               | Type  | Description | Required |
| ------------------ | ----- | ----------- | -------- |
| `carousel_item_id` | `int` |             | ✓        |

### Returns

_Nothing_

## `/api/carouselItems/list/`

### Description

List Carousel Items (admin/support only)

### Parameters

| Name          | Type   | Description | Required |
| ------------- | ------ | ----------- | -------- |
| `active_only` | `bool` |             | ✓        |

### Returns

```typescript
types.CarouselItemListPayload;
```

## `/api/carouselItems/update/`

### Description

Update a Carousel Item

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `button_title`     | `string`       |             | ✓        |
| `carousel_item_id` | `int`          |             | ✓        |
| `excerpt`          | `string`       |             | ✓        |
| `image_url`        | `string`       |             | ✓        |
| `is_active`        | `bool`         |             | ✓        |
| `link`             | `string`       |             | ✓        |
| `title`            | `string`       |             | ✓        |
| `expiration_date`  | `null\|string` |             |          |
| `status`           | `bool\|null`   |             |          |

### Returns

_Nothing_

# Certificate

CertificateController

## `/api/certificate/generateContestCertificates/`

### Description

Generates all the certificates for a contest given its contest alias.

### Parameters

| Name                  | Type           | Description | Required |
| --------------------- | -------------- | ----------- | -------- |
| `certificates_cutoff` | `int\|null`    |             |          |
| `contest_alias`       | `string\|null` |             |          |

### Returns

_Nothing_

## `/api/certificate/getCertificatePdf/`

### Description

API to generate the certificate PDF

### Parameters

| Name                | Type     | Description | Required |
| ------------------- | -------- | ----------- | -------- |
| `verification_code` | `string` |             | ✓        |

### Returns

| Name          | Type     |
| ------------- | -------- |
| `certificate` | `string` |

## `/api/certificate/getUserCertificates/`

### Description

Get all the certificates belonging to a user

### Parameters

| Name      | Type        | Description | Required |
| --------- | ----------- | ----------- | -------- |
| `user_id` | `int\|null` |             |          |

### Returns

| Name           | Type                              |
| -------------- | --------------------------------- |
| `certificates` | `List[types.CertificateListItem]` |

## `/api/certificate/validateCertificate/`

### Description

API to validate a certificate

### Parameters

| Name                | Type     | Description | Required |
| ------------------- | -------- | ----------- | -------- |
| `verification_code` | `string` |             | ✓        |

### Returns

| Name    | Type      |
| ------- | --------- |
| `valid` | `boolean` |

# Clarification

Description of ClarificationController

## `/api/clarification/create/`

### Description

Creates a Clarification for a contest or an assignment of a course

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `message`          | `string`       |             | ✓        |
| `problem_alias`    | `string`       |             | ✓        |
| `assignment_alias` | `string\|null` |             |          |
| `contest_alias`    | `string\|null` |             |          |
| `course_alias`     | `string\|null` |             |          |
| `username`         | `null\|string` |             |          |

### Returns

```typescript
types.Clarification;
```

## `/api/clarification/details/`

### Description

API for getting a clarification

### Parameters

| Name               | Type  | Description | Required |
| ------------------ | ----- | ----------- | -------- |
| `clarification_id` | `int` |             | ✓        |

### Returns

| Name            | Type     |
| --------------- | -------- |
| `answer`        | `string` |
| `message`       | `string` |
| `problem_id`    | `number` |
| `problemset_id` | `number` |
| `time`          | `Date`   |

## `/api/clarification/update/`

### Description

Update a clarification

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `clarification_id` | `int`          |             | ✓        |
| `answer`           | `null\|string` |             |          |
| `message`          | `null\|string` |             |          |
| `public`           | `bool\|null`   |             |          |

### Returns

_Nothing_

# Contest

ContestController

## `/api/contest/activityReport/`

### Description

Returns a report with all user activity for a contest.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `length`        | `int\|null`    |             |          |
| `page`          | `int\|null`    |             |          |
| `token`         | `null\|string` |             |          |

### Returns

| Name         | Type                        |
| ------------ | --------------------------- |
| `events`     | `List[types.ActivityEvent]` |
| `pagerItems` | `List[types.PageItem]`      |

## `/api/contest/addAdmin/`

### Description

Adds an admin to a contest

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `contest_alias`   | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/addGroup/`

### Description

Adds a group to a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `group`         | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/addGroupAdmin/`

### Description

Adds a group admin to a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `group`         | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/addProblem/`

### Description

Adds a problem to a contest

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `contest_alias`    | `string`       |             | ✓        |
| `order_in_contest` | `int`          |             | ✓        |
| `points`           | `float`        |             | ✓        |
| `problem_alias`    | `string`       |             | ✓        |
| `commit`           | `null\|string` |             |          |

### Returns

| Name             | Type     |
| ---------------- | -------- |
| `solutionStatus` | `string` |

## `/api/contest/addUser/`

### Description

Adds a user to a contest.
By default, any user can view details of public contests.
Only users added through this API can view private contests

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `contest_alias`   | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/adminDetails/`

### Description

Returns details of a Contest, for administrators. This differs from
apiDetails in the sense that it does not attempt to calculate the
remaining time from the contest, or register the opened time.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `token`         | `null\|string` |             |          |

### Returns

```typescript
types.ContestAdminDetails;
```

## `/api/contest/adminList/`

### Description

Returns a list of contests where current user has admin rights (or is
the director).

### Parameters

| Name            | Type         | Description | Required |
| --------------- | ------------ | ----------- | -------- |
| `page`          | `int\|null`  |             |          |
| `page_size`     | `int\|null`  |             |          |
| `show_archived` | `bool\|null` |             |          |

### Returns

| Name       | Type                  |
| ---------- | --------------------- |
| `contests` | `List[types.Contest]` |

## `/api/contest/admins/`

### Description

Returns all contest administrators

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

| Name           | Type                                                   |
| -------------- | ------------------------------------------------------ |
| `admins`       | `List[{ role: string; username: string; }]`            |
| `group_admins` | `List[{ alias: string; name: string; role: string; }]` |

## `/api/contest/arbitrateRequest/`

### Description

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `username`      | `string`       |             | ✓        |
| `note`          | `null\|string` |             |          |
| `resolution`    | `mixed`        |             |          |

### Returns

_Nothing_

## `/api/contest/archive/`

### Description

Archives or Unarchives a contest if user is the creator

### Parameters

| Name            | Type         | Description | Required |
| --------------- | ------------ | ----------- | -------- |
| `contest_alias` | `string`     |             | ✓        |
| `archive`       | `bool\|null` |             |          |

### Returns

_Nothing_

## `/api/contest/clarifications/`

### Description

Get clarifications of a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `offset`        | `int`    |             | ✓        |
| `rowcount`      | `int`    |             | ✓        |

### Returns

| Name             | Type                        |
| ---------------- | --------------------------- |
| `clarifications` | `List[types.Clarification]` |

## `/api/contest/clone/`

### Description

Clone a contest

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `description`   | `string`       |             | ✓        |
| `start_time`    | `int`          |             | ✓        |
| `title`         | `string`       |             | ✓        |
| `alias`         | `null\|string` |             |          |
| `auth_token`    | `null\|string` |             |          |

### Returns

| Name    | Type     |
| ------- | -------- |
| `alias` | `string` |

## `/api/contest/contestants/`

### Description

Return users who participate in a contest, as long as contest admin
has chosen to ask for users information and contestants have
previously agreed to share their information.

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

| Name          | Type                     |
| ------------- | ------------------------ |
| `contestants` | `List[types.Contestant]` |

## `/api/contest/create/`

### Description

Creates a new contest

### Parameters

| Name                        | Type                                                       | Description | Required |
| --------------------------- | ---------------------------------------------------------- | ----------- | -------- |
| `finish_time`               | `int`                                                      |             | ✓        |
| `start_time`                | `int`                                                      |             | ✓        |
| `submissions_gap`           | `int`                                                      |             | ✓        |
| `window_length`             | `int`                                                      |             | ✓        |
| `admission_mode`            | `'private'\|'public'\|'registration'\|null`                |             |          |
| `alias`                     | `null\|string`                                             |             |          |
| `check_plagiarism`          | `bool\|null`                                               |             |          |
| `contest_for_teams`         | `bool\|null`                                               |             |          |
| `description`               | `null\|string`                                             |             |          |
| `feedback`                  | `'detailed'\|'none'\|'summary'\|null`                      |             |          |
| `languages`                 | `null\|string`                                             |             |          |
| `needs_basic_information`   | `bool\|null`                                               |             |          |
| `penalty`                   | `int\|null`                                                |             |          |
| `penalty_calc_policy`       | `'max'\|'sum'\|null`                                       |             |          |
| `penalty_type`              | `'contest_start'\|'none'\|'problem_open'\|'runtime'\|null` |             |          |
| `points_decay_factor`       | `float\|null`                                              |             |          |
| `problems`                  | `null\|string`                                             |             |          |
| `recommended`               | `bool\|null`                                               |             |          |
| `requests_user_information` | `bool\|null`                                               |             |          |
| `score_mode`                | `'all_or_nothing'\|'max_per_group'\|'partial'\|null`       |             |          |
| `scoreboard`                | `float\|null`                                              |             |          |
| `show_scoreboard_after`     | `bool\|null`                                               |             |          |
| `teams_group_alias`         | `null\|string`                                             |             |          |
| `title`                     | `null\|string`                                             |             |          |

### Returns

_Nothing_

## `/api/contest/createVirtual/`

### Description

### Parameters

| Name         | Type     | Description | Required |
| ------------ | -------- | ----------- | -------- |
| `alias`      | `string` |             | ✓        |
| `start_time` | `int`    |             | ✓        |

### Returns

| Name    | Type     |
| ------- | -------- |
| `alias` | `string` |

## `/api/contest/details/`

### Description

Returns details of a Contest. Requesting the details of a contest will
not start the current user into that contest. In order to participate
in the contest, \OmegaUp\Controllers\Contest::apiOpen() must be used.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `token`         | `null\|string` |             |          |

### Returns

```typescript
types.ContestDetails;
```

## `/api/contest/getNumberOfContestants/`

### Description

### Parameters

| Name          | Type     | Description | Required |
| ------------- | -------- | ----------- | -------- |
| `contest_ids` | `string` |             | ✓        |

### Returns

| Name       | Type                         |
| ---------- | ---------------------------- |
| `response` | `{ [key: number]: number; }` |

## `/api/contest/list/`

### Description

Returns a list of contests

### Parameters

| Name             | Type                                                                                | Description | Required |
| ---------------- | ----------------------------------------------------------------------------------- | ----------- | -------- |
| `admission_mode` | `'private'\|'public'\|'registration'\|null`                                         |             |          |
| `filter`         | `'all'\|'recommended'\|'signedup'\|null`                                            |             |          |
| `page`           | `int\|null`                                                                         |             |          |
| `page_size`      | `int\|null`                                                                         |             |          |
| `participating`  | `int\|null`                                                                         |             |          |
| `query`          | `null\|string`                                                                      |             |          |
| `recommended`    | `int\|null`                                                                         |             |          |
| `sort_order`     | `'contestants'\|'duration'\|'ends'\|'none'\|'organizer'\|'signedup'\|'title'\|null` |             |          |
| `tab_name`       | `'all'\|'current'\|'future'\|'past'\|null`                                          |             |          |

### Returns

```typescript
types.ContestListTabPayload;
```

## `/api/contest/listAllTabs/`

### Description

Returns paginated contest lists for current, past, and future in one API call.

### Parameters

| Name             | Type                                                                                | Description | Required |
| ---------------- | ----------------------------------------------------------------------------------- | ----------- | -------- |
| `admission_mode` | `'private'\|'public'\|'registration'\|null`                                         |             |          |
| `filter`         | `'all'\|'recommended'\|'signedup'\|null`                                            |             |          |
| `page`           | `int\|null`                                                                         |             |          |
| `page_size`      | `int\|null`                                                                         |             |          |
| `participating`  | `int\|null`                                                                         |             |          |
| `query`          | `null\|string`                                                                      |             |          |
| `recommended`    | `int\|null`                                                                         |             |          |
| `sort_order`     | `'contestants'\|'duration'\|'ends'\|'none'\|'organizer'\|'signedup'\|'title'\|null` |             |          |
| `tab_name`       | `'all'\|'current'\|'future'\|'past'\|null`                                          |             |          |

### Returns

| Name      | Type                          |
| --------- | ----------------------------- |
| `current` | `types.ContestListTabPayload` |

**`types.ContestListTabPayload` fields:**

| Name                | Type                          | Required |
| ------------------- | ----------------------------- | -------- |
| `number_of_results` | `number`                      | ✓        |
| `results`           | `List[types.ContestListItem]` | ✓        |

| `future` | `types.ContestListTabPayload` |

**`types.ContestListTabPayload` fields:**

| Name                | Type                          | Required |
| ------------------- | ----------------------------- | -------- |
| `number_of_results` | `number`                      | ✓        |
| `results`           | `List[types.ContestListItem]` | ✓        |

| `past` | `types.ContestListTabPayload` |

**`types.ContestListTabPayload` fields:**

| Name                | Type                          | Required |
| ------------------- | ----------------------------- | -------- |
| `number_of_results` | `number`                      | ✓        |
| `results`           | `List[types.ContestListItem]` | ✓        |

## `/api/contest/listParticipating/`

### Description

Returns a list of contests where current user is participating in

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `page`          | `int\|null`    |             |          |
| `page_size`     | `int\|null`    |             |          |
| `query`         | `null\|string` |             |          |
| `show_archived` | `bool\|null`   |             |          |

### Returns

| Name       | Type                  |
| ---------- | --------------------- |
| `contests` | `List[types.Contest]` |
| `count`    | `number`              |

## `/api/contest/myList/`

### Description

Returns a list of contests where current user is the director

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `page`          | `int\|null`    |             |          |
| `page_size`     | `int\|null`    |             |          |
| `query`         | `null\|string` |             |          |
| `show_archived` | `bool\|null`   |             |          |

### Returns

| Name       | Type                  |
| ---------- | --------------------- |
| `contests` | `List[types.Contest]` |
| `count`    | `number`              |

## `/api/contest/open/`

### Description

Joins a contest - explicitly adds a identity to a contest.

### Parameters

| Name                     | Type           | Description | Required |
| ------------------------ | -------------- | ----------- | -------- |
| `contest_alias`          | `string`       |             | ✓        |
| `privacy_git_object_id`  | `string`       |             | ✓        |
| `statement_type`         | `string`       |             | ✓        |
| `share_user_information` | `bool\|null`   |             |          |
| `token`                  | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/contest/problemChangeLogs/`

### Description

Returns the problem change log for a contest.
Queries the Contest_Problem_Change_Log table directly to get the change history of problems in a contest, including additions, removals, and modifications.

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

| Name   | Type                                  |
| ------ | ------------------------------------- |
| `logs` | `List[types.ContestProblemChangeLog]` |

## `/api/contest/problemClarifications/`

### Description

Get clarifications of problem in a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `offset`        | `int`    |             | ✓        |
| `problem_alias` | `string` |             | ✓        |
| `rowcount`      | `int`    |             | ✓        |

### Returns

| Name             | Type                        |
| ---------------- | --------------------------- |
| `clarifications` | `List[types.Clarification]` |

## `/api/contest/problems/`

### Description

Gets the problems from a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

| Name       | Type                                        |
| ---------- | ------------------------------------------- |
| `problems` | `List[types.ProblemsetProblemWithVersions]` |

## `/api/contest/publicDetails/`

### Description

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

```typescript
types.ContestPublicDetails;
```

## `/api/contest/registerForContest/`

### Description

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/removeAdmin/`

### Description

Removes an admin from a contest

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `contest_alias`   | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/removeGroup/`

### Description

Removes a group from a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `group`         | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/removeGroupAdmin/`

### Description

Removes a group admin from a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `group`         | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/removeProblem/`

### Description

Removes a problem from a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |
| `problem_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/removeUser/`

### Description

Remove a user from a private contest

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `contest_alias`   | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/contest/replaceTeamsGroup/`

### Description

Replace the teams group assigned to a contest

### Parameters

| Name                | Type     | Description                  | Required |
| ------------------- | -------- | ---------------------------- | -------- |
| `contest_alias`     | `string` | The alias of the contest     | ✓        |
| `teams_group_alias` | `string` | The alias of the teams group | ✓        |

### Returns

_Nothing_

## `/api/contest/report/`

### Description

Returns a detailed report of the contest

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `auth_token`    | `null\|string` |             |          |
| `filterBy`      | `null\|string` |             |          |

### Returns

| Name          | Type                                      |
| ------------- | ----------------------------------------- |
| `finish_time` | `Date`                                    |
| `problems`    | `List[{ alias: string; order: number; }]` |
| `ranking`     | `List[types.ContestReport]`               |
| `start_time`  | `Date`                                    |
| `time`        | `Date`                                    |
| `title`       | `string`                                  |

## `/api/contest/requests/`

### Description

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

| Name            | Type                                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `contest_alias` | `string`                                                                                                                                 |
| `users`         | `List[{ accepted: boolean; admin?: { username?: string; }; country: string; last_update: Date; request_time: Date; username: string; }]` |

## `/api/contest/role/`

### Description

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `token`         | `null\|string` |             |          |

### Returns

| Name    | Type      |
| ------- | --------- |
| `admin` | `boolean` |

## `/api/contest/runs/`

### Description

Returns all runs for a contest

### Parameters

| Name            | Type                                                                                                                                                                                                                      | Description | Required |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | -------- |
| `contest_alias` | `string`                                                                                                                                                                                                                  |             | ✓        |
| `problem_alias` | `string`                                                                                                                                                                                                                  |             | ✓        |
| `language`      | `'c11-clang'\|'c11-gcc'\|'cat'\|'cpp11-clang'\|'cpp11-gcc'\|'cpp17-clang'\|'cpp17-gcc'\|'cpp20-clang'\|'cpp20-gcc'\|'cs'\|'go'\|'hs'\|'java'\|'js'\|'kj'\|'kp'\|'rk'\|'kt'\|'lua'\|'pas'\|'py2'\|'py3'\|'rb'\|'rs'\|null` |             |          |
| `offset`        | `int\|null`                                                                                                                                                                                                               |             |          |
| `rowcount`      | `int\|null`                                                                                                                                                                                                               |             |          |
| `status`        | `'compiling'\|'new'\|'ready'\|'running'\|'waiting'\|null`                                                                                                                                                                 |             |          |
| `username`      | `null\|string`                                                                                                                                                                                                            |             |          |
| `verdict`       | `'AC'\|'CE'\|'JE'\|'MLE'\|'NO-AC'\|'OLE'\|'PA'\|'RFE'\|'RTE'\|'TLE'\|'VE'\|'WA'\|null`                                                                                                                                    |             |          |

### Returns

| Name        | Type              |
| ----------- | ----------------- |
| `runs`      | `List[types.Run]` |
| `totalRuns` | `number`          |

## `/api/contest/runsDiff/`

### Description

Return a report of which runs would change due to a version change.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `version`       | `string`       |             | ✓        |
| `problem_alias` | `null\|string` |             |          |

### Returns

| Name   | Type                                                                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `diff` | `List[{ guid: string; new_score: number; new_status: string; new_verdict: string; old_score: number; old_status: string; old_verdict: string; problemset_id: number; username: string; }]` |

## `/api/contest/scoreboard/`

### Description

Returns the Scoreboard

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `token`         | `null\|string` |             |          |

### Returns

```typescript
types.Scoreboard;
```

## `/api/contest/scoreboardEvents/`

### Description

Returns the Scoreboard events

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `token`         | `null\|string` |             |          |

### Returns

| Name     | Type                          |
| -------- | ----------------------------- |
| `events` | `List[types.ScoreboardEvent]` |

## `/api/contest/scoreboardMerge/`

### Description

Gets the accomulative scoreboard for an array of contests

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `contest_aliases`  | `string`       |             | ✓        |
| `contest_params`   | `mixed`        |             |          |
| `usernames_filter` | `null\|string` |             |          |

### Returns

| Name      | Type                                |
| --------- | ----------------------------------- |
| `ranking` | `List[types.MergedScoreboardEntry]` |

## `/api/contest/searchUsers/`

### Description

Search users in contest

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `string`       |             | ✓        |
| `query`         | `null\|string` |             |          |

### Returns

| Name      | Type                   |
| --------- | ---------------------- |
| `results` | `List[types.ListItem]` |

## `/api/contest/setRecommended/`

### Description

Given a contest_alias, sets the recommended flag on/off.
Only omegaUp admins and support team members can call this API.

### Parameters

| Name            | Type         | Description | Required |
| --------------- | ------------ | ----------- | -------- |
| `contest_alias` | `string`     |             | ✓        |
| `value`         | `bool\|null` |             |          |

### Returns

_Nothing_

## `/api/contest/stats/`

### Description

Stats of a contest

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `null\|string` |             |          |

### Returns

| Name                 | Type                         |
| -------------------- | ---------------------------- |
| `distribution`       | `{ [key: number]: number; }` |
| `max_wait_time`      | `Date`                       |
| `max_wait_time_guid` | `string`                     |
| `pending_runs`       | `List[string]`               |
| `size_of_bucket`     | `number`                     |
| `total_points`       | `number`                     |
| `total_runs`         | `number`                     |
| `verdict_counts`     | `{ [key: string]: number; }` |

## `/api/contest/update/`

### Description

Update a Contest

### Parameters

| Name                                         | Type                                                       | Description | Required |
| -------------------------------------------- | ---------------------------------------------------------- | ----------- | -------- |
| `contest_alias`                              | `string`                                                   |             | ✓        |
| `finish_time`                                | `int`                                                      |             | ✓        |
| `start_time`                                 | `int`                                                      |             | ✓        |
| `submissions_gap`                            | `int`                                                      |             | ✓        |
| `window_length`                              | `int`                                                      |             | ✓        |
| `admission_mode`                             | `null\|string`                                             |             |          |
| `alias`                                      | `null\|string`                                             |             |          |
| `check_plagiarism`                           | `bool\|null`                                               |             |          |
| `contest_for_teams`                          | `bool\|null`                                               |             |          |
| `default_show_all_contestants_in_scoreboard` | `bool\|null`                                               |             |          |
| `description`                                | `null\|string`                                             |             |          |
| `feedback`                                   | `'detailed'\|'none'\|'summary'\|null`                      |             |          |
| `languages`                                  | `null\|string`                                             |             |          |
| `needs_basic_information`                    | `bool\|null`                                               |             |          |
| `penalty`                                    | `int\|null`                                                |             |          |
| `penalty_calc_policy`                        | `'max'\|'sum'\|null`                                       |             |          |
| `penalty_type`                               | `'contest_start'\|'none'\|'problem_open'\|'runtime'\|null` |             |          |
| `points_decay_factor`                        | `float\|null`                                              |             |          |
| `problems`                                   | `null\|string`                                             |             |          |
| `recommended`                                | `bool\|null`                                               |             |          |
| `requests_user_information`                  | `'no'\|'optional'\|'required'\|null`                       |             |          |
| `score_mode`                                 | `'all_or_nothing'\|'max_per_group'\|'partial'\|null`       |             |          |
| `scoreboard`                                 | `float\|null`                                              |             |          |
| `show_scoreboard_after`                      | `bool\|null`                                               |             |          |
| `teams_group_alias`                          | `null\|string`                                             |             |          |
| `title`                                      | `null\|string`                                             |             |          |

### Returns

| Name             | Type     |
| ---------------- | -------- |
| `teamsGroupName` | `string` |
| `title`          | `string` |

## `/api/contest/updateEndTimeForIdentity/`

### Description

Update Contest end time for an identity when window_length
option is turned on

### Parameters

| Name            | Type                 | Description | Required |
| --------------- | -------------------- | ----------- | -------- |
| `contest_alias` | `string`             |             | ✓        |
| `end_time`      | `\OmegaUp\Timestamp` |             | ✓        |
| `username`      | `string`             |             | ✓        |

### Returns

_Nothing_

## `/api/contest/users/`

### Description

Returns ALL identities participating in a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `contest_alias` | `string` |             | ✓        |

### Returns

| Name     | Type                                     |
| -------- | ---------------------------------------- |
| `groups` | `List[{ alias: string; name: string; }]` |
| `users`  | `List[types.ContestUser]`                |

# Course

CourseController

## `/api/course/activityReport/`

### Description

Returns a report with all user activity for a course.

### Parameters

| Name           | Type        | Description | Required |
| -------------- | ----------- | ----------- | -------- |
| `course_alias` | `string`    |             | ✓        |
| `length`       | `int\|null` |             |          |
| `page`         | `int\|null` |             |          |

### Returns

| Name         | Type                        |
| ------------ | --------------------------- |
| `events`     | `List[types.ActivityEvent]` |
| `pagerItems` | `List[types.PageItem]`      |

## `/api/course/addAdmin/`

### Description

Adds an admin to a course

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `course_alias`    | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/addGroupAdmin/`

### Description

Adds an group admin to a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |
| `group`        | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/addGroupTeachingAssistant/`

### Description

Adds an group teaching assistant to a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |
| `group`        | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/addProblem/`

### Description

Adds a problem to an assignment

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `assignment_alias` | `string`       |             | ✓        |
| `course_alias`     | `string`       |             | ✓        |
| `points`           | `float`        |             | ✓        |
| `problem_alias`    | `string`       |             | ✓        |
| `commit`           | `null\|string` |             |          |
| `is_extra_problem` | `null\|bool`   |             |          |

### Returns

| Name             | Type     |
| ---------------- | -------- |
| `solutionStatus` | `string` |

## `/api/course/addStudent/`

### Description

Add Student to Course.

### Parameters

| Name                           | Type         | Description | Required |
| ------------------------------ | ------------ | ----------- | -------- |
| `accept_teacher_git_object_id` | `string`     |             | ✓        |
| `course_alias`                 | `string`     |             | ✓        |
| `privacy_git_object_id`        | `string`     |             | ✓        |
| `share_user_information`       | `bool`       |             | ✓        |
| `statement_type`               | `string`     |             | ✓        |
| `usernameOrEmail`              | `string`     |             | ✓        |
| `accept_teacher`               | `bool\|null` |             |          |

### Returns

_Nothing_

## `/api/course/addTeachingAssistant/`

### Description

Adds a teaching assistant to a course

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `course_alias`    | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/adminDetails/`

### Description

Returns all details of a given Course

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `alias` | `string` |             | ✓        |

### Returns

```typescript
types.CourseDetails;
```

## `/api/course/admins/`

### Description

Returns all course administrators

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name                        | Type                                                   |
| --------------------------- | ------------------------------------------------------ |
| `admins`                    | `List[{ role: string; username: string; }]`            |
| `group_admins`              | `List[{ alias: string; name: string; role: string; }]` |
| `group_teaching_assistants` | `List[{ alias: string; name: string; role: string; }]` |
| `teaching_assistants`       | `List[{ role: string; username: string; }]`            |

## `/api/course/arbitrateRequest/`

### Description

Stores the resolution given to a certain request made by a contestant
interested to join the course.

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |
| `resolution`   | `bool`   |             | ✓        |
| `username`     | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/archive/`

### Description

Archives or un-archives a course

### Parameters

| Name           | Type      | Description | Required |
| -------------- | --------- | ----------- | -------- |
| `archive`      | `boolean` |             | ✓        |
| `course_alias` | `string`  |             | ✓        |

### Returns

_Nothing_

## `/api/course/assignmentDetails/`

### Description

Returns details of a given assignment

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `assignment` | `string`       |             | ✓        |
| `course`     | `string`       |             | ✓        |
| `token`      | `null\|string` |             |          |

### Returns

| Name                | Type                            |
| ------------------- | ------------------------------- |
| `admin`             | `boolean`                       |
| `alias`             | `string`                        |
| `assignment_type`   | `string`                        |
| `courseAssignments` | `List[types.CourseAssignment]`  |
| `description`       | `string`                        |
| `director`          | `string`                        |
| `finish_time`       | `Date`                          |
| `name`              | `string`                        |
| `problems`          | `List[types.ProblemsetProblem]` |
| `problemset_id`     | `number`                        |
| `start_time`        | `Date`                          |

## `/api/course/assignmentScoreboard/`

### Description

Gets Scoreboard for an assignment

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `assignment` | `string`       |             | ✓        |
| `course`     | `string`       |             | ✓        |
| `token`      | `null\|string` |             |          |

### Returns

```typescript
types.Scoreboard;
```

## `/api/course/assignmentScoreboardEvents/`

### Description

Returns the Scoreboard events

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `assignment` | `string`       |             | ✓        |
| `course`     | `string`       |             | ✓        |
| `token`      | `null\|string` |             |          |

### Returns

| Name     | Type                          |
| -------- | ----------------------------- |
| `events` | `List[types.ScoreboardEvent]` |

## `/api/course/clarifications/`

### Description

Gets the clarifications of all assignments in a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |
| `offset`       | `int`    |             | ✓        |
| `rowcount`     | `int`    |             | ✓        |

### Returns

| Name             | Type                        |
| ---------------- | --------------------------- |
| `clarifications` | `List[types.Clarification]` |

## `/api/course/clone/`

### Description

Clone a course

### Parameters

| Name           | Type                 | Description | Required |
| -------------- | -------------------- | ----------- | -------- |
| `alias`        | `string`             |             | ✓        |
| `course_alias` | `string`             |             | ✓        |
| `name`         | `string`             |             | ✓        |
| `start_time`   | `\OmegaUp\Timestamp` |             | ✓        |
| `token`        | `null\|string`       |             |          |

### Returns

| Name    | Type     |
| ------- | -------- |
| `alias` | `string` |

## `/api/course/create/`

### Description

Create new course API

### Parameters

| Name                               | Type           | Description | Required |
| ---------------------------------- | -------------- | ----------- | -------- |
| `alias`                            | `string`       |             | ✓        |
| `description`                      | `string`       |             | ✓        |
| `name`                             | `string`       |             | ✓        |
| `start_time`                       | `int`          |             | ✓        |
| `admission_mode`                   | `null\|string` |             |          |
| `archived`                         | `bool\|null`   |             |          |
| `finish_time`                      | `int\|null`    |             |          |
| `languages`                        | `null\|string` |             |          |
| `level`                            | `null\|string` |             |          |
| `minimum_progress_for_certificate` | `int\|null`    |             |          |
| `needs_basic_information`          | `bool\|null`   |             |          |
| `objective`                        | `null\|string` |             |          |
| `requests_user_information`        | `null\|string` |             |          |
| `school_id`                        | `int\|null`    |             |          |
| `show_scoreboard`                  | `bool\|null`   |             |          |

### Returns

_Nothing_

## `/api/course/createAssignment/`

### Description

API to Create an assignment

### Parameters

| Name                 | Type                           | Description | Required |
| -------------------- | ------------------------------ | ----------- | -------- |
| `alias`              | `string`                       |             | ✓        |
| `assignment_type`    | `'homework'\|'lesson'\|'test'` |             | ✓        |
| `course_alias`       | `string`                       |             | ✓        |
| `description`        | `string`                       |             | ✓        |
| `name`               | `string`                       |             | ✓        |
| `start_time`         | `\OmegaUp\Timestamp`           |             | ✓        |
| `finish_time`        | `\OmegaUp\Timestamp\|null`     |             |          |
| `order`              | `int\|null`                    |             |          |
| `problems`           | `null\|string`                 |             |          |
| `publish_time_delay` | `int\|null`                    |             |          |
| `unlimited_duration` | `bool\|null`                   |             |          |

### Returns

_Nothing_

## `/api/course/details/`

### Description

Returns details of a given course

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `alias` | `string` |             | ✓        |

### Returns

```typescript
types.CourseDetails;
```

## `/api/course/generateTokenForCloneCourse/`

### Description

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name    | Type     |
| ------- | -------- |
| `token` | `string` |

## `/api/course/getProblemUsers/`

### Description

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `course_alias`  | `string` |             | ✓        |
| `problem_alias` | `string` |             | ✓        |

### Returns

| Name         | Type           |
| ------------ | -------------- |
| `identities` | `List[string]` |

## `/api/course/introDetails/`

### Description

Show course intro only on public courses when user is not yet registered

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

```typescript
types.IntroDetailsPayload;
```

## `/api/course/listAssignments/`

### Description

List course assignments

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name          | Type                           |
| ------------- | ------------------------------ |
| `assignments` | `List[types.CourseAssignment]` |

## `/api/course/listSolvedProblems/`

### Description

Get Problems solved by users of a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name            | Type                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| `user_problems` | `{ [key: string]: { alias: string; title: string; username: string; }[]; }` |

## `/api/course/listStudents/`

### Description

List students in a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name       | Type                        |
| ---------- | --------------------------- |
| `students` | `List[types.CourseStudent]` |

## `/api/course/listUnsolvedProblems/`

### Description

Get Problems unsolved by users of a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name            | Type                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| `user_problems` | `{ [key: string]: { alias: string; title: string; username: string; }[]; }` |

## `/api/course/myProgress/`

### Description

Returns details of a given course

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `alias` | `string` |             | ✓        |

### Returns

| Name          | Type                       |
| ------------- | -------------------------- |
| `assignments` | `types.AssignmentProgress` |

**`types.AssignmentProgress` type:**

```typescript
{ [key: string]: types.Progress; }
```

An object with `string` keys and `types.Progress` values.

## `/api/course/problemClarifications/`

### Description

Get clarifications of problem in a contest

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `assignment_alias` | `string` |             | ✓        |
| `course_alias`     | `string` |             | ✓        |
| `offset`           | `int`    |             | ✓        |
| `problem_alias`    | `string` |             | ✓        |
| `rowcount`         | `int`    |             | ✓        |

### Returns

| Name             | Type                        |
| ---------------- | --------------------------- |
| `clarifications` | `List[types.Clarification]` |

## `/api/course/registerForCourse/`

### Description

### Parameters

| Name                     | Type         | Description | Required |
| ------------------------ | ------------ | ----------- | -------- |
| `course_alias`           | `string`     |             | ✓        |
| `accept_teacher`         | `bool\|null` |             |          |
| `share_user_information` | `bool\|null` |             |          |

### Returns

_Nothing_

## `/api/course/removeAdmin/`

### Description

Removes an admin from a course

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `course_alias`    | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/removeAssignment/`

### Description

Remove an assignment from a course

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `assignment_alias` | `string` |             | ✓        |
| `course_alias`     | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/removeGroupAdmin/`

### Description

Removes a group admin from a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |
| `group`        | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/removeGroupTeachingAssistant/`

### Description

Removes a group teaching assistant from a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |
| `group`        | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/removeProblem/`

### Description

Remove a problem from an assignment

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `assignment_alias` | `string` |             | ✓        |
| `course_alias`     | `string` |             | ✓        |
| `problem_alias`    | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/removeStudent/`

### Description

Remove Student from Course

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `course_alias`    | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/removeTeachingAssistant/`

### Description

Removes a teaching assistant from a course

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `course_alias`    | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/requestFeedback/`

### Description

Request feedback and its corresponding notification

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `assignment_alias` | `string` |             | ✓        |
| `course_alias`     | `string` |             | ✓        |
| `guid`             | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/requests/`

### Description

Returns the list of requests made by participants who are interested to
join the course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name    | Type                          |
| ------- | ----------------------------- |
| `users` | `List[types.IdentityRequest]` |

## `/api/course/runs/`

### Description

Returns all runs for a course

### Parameters

| Name               | Type                                                                                                                                                                                                                      | Description | Required |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | -------- |
| `assignment_alias` | `string`                                                                                                                                                                                                                  |             | ✓        |
| `course_alias`     | `string`                                                                                                                                                                                                                  |             | ✓        |
| `execution`        | `'EXECUTION_COMPILATION_ERROR'\|'EXECUTION_FINISHED'\|'EXECUTION_INTERRUPTED'\|'EXECUTION_JUDGE_ERROR'\|'EXECUTION_RUNTIME_ERROR'\|'EXECUTION_RUNTIME_FUNCTION_ERROR'\|'EXECUTION_VALIDATOR_ERROR'\|null`                 |             |          |
| `language`         | `'c11-clang'\|'c11-gcc'\|'cat'\|'cpp11-clang'\|'cpp11-gcc'\|'cpp17-clang'\|'cpp17-gcc'\|'cpp20-clang'\|'cpp20-gcc'\|'cs'\|'go'\|'hs'\|'java'\|'js'\|'kj'\|'kp'\|'rk'\|'kt'\|'lua'\|'pas'\|'py2'\|'py3'\|'rb'\|'rs'\|null` |             |          |
| `offset`           | `int\|null`                                                                                                                                                                                                               |             |          |
| `output`           | `'OUTPUT_CORRECT'\|'OUTPUT_EXCEEDED'\|'OUTPUT_INCORRECT'\|'OUTPUT_INTERRUPTED'\|null`                                                                                                                                     |             |          |
| `problem_alias`    | `null\|string`                                                                                                                                                                                                            |             |          |
| `rowcount`         | `int\|null`                                                                                                                                                                                                               |             |          |
| `status`           | `'compiling'\|'new'\|'ready'\|'running'\|'waiting'\|null`                                                                                                                                                                 |             |          |
| `username`         | `null\|string`                                                                                                                                                                                                            |             |          |
| `verdict`          | `'AC'\|'CE'\|'JE'\|'MLE'\|'NO-AC'\|'OLE'\|'PA'\|'RFE'\|'RTE'\|'TLE'\|'VE'\|'WA'\|null`                                                                                                                                    |             |          |

### Returns

| Name        | Type              |
| ----------- | ----------------- |
| `runs`      | `List[types.Run]` |
| `totalRuns` | `number`          |

## `/api/course/searchUsers/`

### Description

Search users in course assignment

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `assignment_alias` | `string`       |             | ✓        |
| `course_alias`     | `string`       |             | ✓        |
| `query`            | `null\|string` |             |          |

### Returns

| Name      | Type                   |
| --------- | ---------------------- |
| `results` | `List[types.ListItem]` |

## `/api/course/studentProgress/`

### Description

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `assignment_alias` | `string` |             | ✓        |
| `course_alias`     | `string` |             | ✓        |
| `usernameOrEmail`  | `string` |             | ✓        |

### Returns

| Name       | Type                        |
| ---------- | --------------------------- |
| `problems` | `List[types.CourseProblem]` |

## `/api/course/studentsProgress/`

### Description

### Parameters

| Name     | Type     | Description | Required |
| -------- | -------- | ----------- | -------- |
| `course` | `string` |             | ✓        |
| `length` | `int`    |             | ✓        |
| `page`   | `int`    |             | ✓        |

### Returns

| Name       | Type                                  |
| ---------- | ------------------------------------- |
| `nextPage` | `number`                              |
| `progress` | `List[types.StudentProgressInCourse]` |

## `/api/course/toggleTeachingAssistant/`

### Description

Toggles the AI Teaching Assistant feature for a course

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `course_alias` | `string` |             | ✓        |

### Returns

| Name                         | Type      |
| ---------------------------- | --------- |
| `teaching_assistant_enabled` | `boolean` |

## `/api/course/update/`

### Description

Edit Course contents

### Parameters

| Name                        | Type                                        | Description | Required |
| --------------------------- | ------------------------------------------- | ----------- | -------- |
| `alias`                     | `string`                                    |             | ✓        |
| `languages`                 | `string`                                    |             | ✓        |
| `school_id`                 | `int`                                       |             | ✓        |
| `admission_mode`            | `'private'\|'public'\|'registration'\|null` |             |          |
| `description`               | `null\|string`                              |             |          |
| `finish_time`               | `\OmegaUp\Timestamp\|null`                  |             |          |
| `level`                     | `null\|string`                              |             |          |
| `name`                      | `null\|string`                              |             |          |
| `needs_basic_information`   | `bool\|null`                                |             |          |
| `objective`                 | `null\|string`                              |             |          |
| `recommended`               | `bool\|null`                                |             |          |
| `requests_user_information` | `'no'\|'optional'\|'required'\|null`        |             |          |
| `show_scoreboard`           | `bool\|null`                                |             |          |
| `start_time`                | `\OmegaUp\Timestamp\|null`                  |             |          |
| `unlimited_duration`        | `bool\|null`                                |             |          |

### Returns

_Nothing_

## `/api/course/updateAssignment/`

### Description

Update an assignment

### Parameters

| Name                 | Type                       | Description | Required |
| -------------------- | -------------------------- | ----------- | -------- |
| `assignment`         | `string`                   |             | ✓        |
| `course`             | `string`                   |             | ✓        |
| `finish_time`        | `\OmegaUp\Timestamp\|null` |             |          |
| `start_time`         | `\OmegaUp\Timestamp\|null` |             |          |
| `unlimited_duration` | `bool\|null`               |             |          |

### Returns

_Nothing_

## `/api/course/updateAssignmentsOrder/`

### Description

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `assignments`  | `string` |             | ✓        |
| `course_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/course/updateProblemsOrder/`

### Description

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `assignment_alias` | `string` |             | ✓        |
| `course_alias`     | `string` |             | ✓        |
| `problems`         | `string` |             | ✓        |

### Returns

_Nothing_

# GSoC

GSoC Controller

## `/api/gSoC/createEdition/`

### Description

Creates a new GSoC edition (admin only)

### Parameters

| Name                   | Type           | Description | Required |
| ---------------------- | -------------- | ----------- | -------- |
| `year`                 | `int`          |             | ✓        |
| `application_deadline` | `null\|string` |             |          |
| `is_active`            | `bool\|null`   |             |          |

### Returns

| Name         | Type     |
| ------------ | -------- |
| `edition_id` | `number` |

## `/api/gSoC/createIdea/`

### Description

Creates a new GSoC idea (admin only)

### Parameters

| Name                   | Type           | Description | Required |
| ---------------------- | -------------- | ----------- | -------- |
| `edition_id`           | `int`          |             | ✓        |
| `title`                | `string`       |             | ✓        |
| `blog_link`            | `null\|string` |             |          |
| `brief_description`    | `null\|string` |             |          |
| `contributor_username` | `null\|string` |             |          |
| `estimated_hours`      | `int\|null`    |             |          |
| `expected_results`     | `null\|string` |             |          |
| `possible_mentors`     | `null\|string` |             |          |
| `preferred_skills`     | `null\|string` |             |          |
| `skill_level`          | `null\|string` |             |          |
| `status`               | `null\|string` |             |          |

### Returns

| Name      | Type     |
| --------- | -------- |
| `idea_id` | `number` |

## `/api/gSoC/deleteIdea/`

### Description

Deletes a GSoC idea (admin only)

### Parameters

| Name      | Type  | Description | Required |
| --------- | ----- | ----------- | -------- |
| `idea_id` | `int` |             | ✓        |

### Returns

| Name      | Type      |
| --------- | --------- |
| `deleted` | `boolean` |

## `/api/gSoC/listEditions/`

### Description

Returns a list of all GSoC editions

### Returns

```typescript
types.GSoCEditionListPayload;
```

## `/api/gSoC/listIdeas/`

### Description

Returns a list of GSoC ideas, optionally filtered by edition and status

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `edition_id` | `int\|null`    |             |          |
| `status`     | `null\|string` |             |          |

### Returns

```typescript
types.GSoCIdeaListPayload;
```

## `/api/gSoC/updateEdition/`

### Description

Updates a GSoC edition (admin only)

### Parameters

| Name                   | Type           | Description | Required |
| ---------------------- | -------------- | ----------- | -------- |
| `edition_id`           | `int`          |             | ✓        |
| `application_deadline` | `null\|string` |             |          |
| `is_active`            | `bool\|null`   |             |          |
| `year`                 | `int\|null`    |             |          |

### Returns

| Name      | Type      |
| --------- | --------- |
| `updated` | `boolean` |

## `/api/gSoC/updateIdea/`

### Description

Updates a GSoC idea (admin only)

### Parameters

| Name                   | Type           | Description | Required |
| ---------------------- | -------------- | ----------- | -------- |
| `idea_id`              | `int`          |             | ✓        |
| `blog_link`            | `null\|string` |             |          |
| `brief_description`    | `null\|string` |             |          |
| `contributor_username` | `null\|string` |             |          |
| `edition_id`           | `int\|null`    |             |          |
| `estimated_hours`      | `int\|null`    |             |          |
| `expected_results`     | `null\|string` |             |          |
| `possible_mentors`     | `null\|string` |             |          |
| `preferred_skills`     | `null\|string` |             |          |
| `skill_level`          | `null\|string` |             |          |
| `status`               | `null\|string` |             |          |
| `title`                | `null\|string` |             |          |

### Returns

| Name      | Type      |
| --------- | --------- |
| `updated` | `boolean` |

# Grader

Description of GraderController

## `/api/grader/status/`

### Description

Calls to /status grader

### Returns

| Name     | Type                 |
| -------- | -------------------- |
| `grader` | `types.GraderStatus` |

**`types.GraderStatus` structure:**

```typescript
{
  broadcaster_sockets: number;
  embedded_runner: boolean;
  queue: {
  run_queue_length: number;
  runner_queue_length: number;
  runners: string[];
  running: {
  id: number;
  name: string;
}[];
};
  status: string;
}
```

# Group

GroupController

## `/api/group/addUser/`

### Description

Add identity to group

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `group_alias`     | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/group/create/`

### Description

New group

### Parameters

| Name          | Type     | Description | Required |
| ------------- | -------- | ----------- | -------- |
| `alias`       | `string` |             | ✓        |
| `description` | `string` |             | ✓        |
| `name`        | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/group/createScoreboard/`

### Description

Create a scoreboard set to a group

### Parameters

| Name          | Type           | Description | Required |
| ------------- | -------------- | ----------- | -------- |
| `group_alias` | `string`       |             | ✓        |
| `name`        | `string`       |             | ✓        |
| `alias`       | `null\|string` |             |          |
| `description` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/group/details/`

### Description

Details of a group (scoreboards)

### Parameters

| Name          | Type     | Description | Required |
| ------------- | -------- | ----------- | -------- |
| `group_alias` | `string` |             | ✓        |

### Returns

| Name          | Type                                                                         |
| ------------- | ---------------------------------------------------------------------------- |
| `group`       | `{ alias: string; create_time: number; description: string; name: string; }` |
| `scoreboards` | `List[types.GroupScoreboard]`                                                |

## `/api/group/list/`

### Description

Returns a list of groups that match a partial name. This returns an
array instead of an object since it is used by typeahead.

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `query` | `string` |             | ✓        |

### Returns

```typescript
types.GroupListItem[]
```

## `/api/group/members/`

### Description

Members of a group (usernames only).

### Parameters

| Name          | Type     | Description | Required |
| ------------- | -------- | ----------- | -------- |
| `group_alias` | `string` |             | ✓        |

### Returns

| Name         | Type                   |
| ------------ | ---------------------- |
| `identities` | `List[types.Identity]` |

## `/api/group/myList/`

### Description

Returns a list of groups by owner

### Returns

| Name     | Type                                                                             |
| -------- | -------------------------------------------------------------------------------- |
| `groups` | `List[{ alias: string; create_time: Date; description: string; name: string; }]` |

## `/api/group/removeUser/`

### Description

Remove user from group

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `group_alias`     | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/group/update/`

### Description

Update an existing group

### Parameters

| Name          | Type     | Description | Required |
| ------------- | -------- | ----------- | -------- |
| `alias`       | `string` |             | ✓        |
| `description` | `string` |             | ✓        |
| `name`        | `string` |             | ✓        |

### Returns

_Nothing_

# GroupScoreboard

GroupScoreboardController

## `/api/groupScoreboard/addContest/`

### Description

Add contest to a group scoreboard

### Parameters

| Name               | Type         | Description | Required |
| ------------------ | ------------ | ----------- | -------- |
| `contest_alias`    | `string`     |             | ✓        |
| `group_alias`      | `string`     |             | ✓        |
| `scoreboard_alias` | `string`     |             | ✓        |
| `weight`           | `float`      |             | ✓        |
| `only_ac`          | `bool\|null` |             |          |

### Returns

_Nothing_

## `/api/groupScoreboard/details/`

### Description

Details of a scoreboard. Returns a list with all contests that belong to
the given scoreboard_alias

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `group_alias`      | `string` |             | ✓        |
| `scoreboard_alias` | `string` |             | ✓        |

### Returns

```typescript
types.GroupScoreboardDetails;
```

## `/api/groupScoreboard/list/`

### Description

Details of a scoreboard

### Parameters

| Name          | Type           | Description | Required |
| ------------- | -------------- | ----------- | -------- |
| `group_alias` | `null\|string` |             |          |

### Returns

| Name          | Type                                                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `scoreboards` | `List[{ alias: string; create_time: number; description: string; group_id: number; group_scoreboard_id: number; name: string; }]` |

## `/api/groupScoreboard/removeContest/`

### Description

Add contest to a group scoreboard

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `contest_alias`    | `string` |             | ✓        |
| `group_alias`      | `string` |             | ✓        |
| `scoreboard_alias` | `string` |             | ✓        |

### Returns

_Nothing_

# Identity

IdentityController

## `/api/identity/bulkCreate/`

### Description

Entry point for Create bulk Identities API

### Parameters

| Name          | Type           | Description | Required |
| ------------- | -------------- | ----------- | -------- |
| `identities`  | `string`       |             | ✓        |
| `group_alias` | `null\|string` |             |          |
| `name`        | `mixed`        |             |          |
| `username`    | `mixed`        |             |          |

### Returns

_Nothing_

## `/api/identity/bulkCreateForTeams/`

### Description

Entry point for Create bulk Identities for teams API

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `team_group_alias` | `string` |             | ✓        |
| `team_identities`  | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/identity/changePassword/`

### Description

Entry point for change password of an identity

### Parameters

| Name          | Type     | Description | Required |
| ------------- | -------- | ----------- | -------- |
| `group_alias` | `string` |             | ✓        |
| `password`    | `string` |             | ✓        |
| `username`    | `string` |             | ✓        |
| `identities`  | `mixed`  |             |          |
| `name`        | `mixed`  |             |          |

### Returns

_Nothing_

## `/api/identity/create/`

### Description

Entry point for Create an Identity API

### Parameters

| Name          | Type           | Description | Required |
| ------------- | -------------- | ----------- | -------- |
| `gender`      | `string`       |             | ✓        |
| `name`        | `string`       |             | ✓        |
| `password`    | `string`       |             | ✓        |
| `school_name` | `string`       |             | ✓        |
| `username`    | `string`       |             | ✓        |
| `country_id`  | `null\|string` |             |          |
| `group_alias` | `null\|string` |             |          |
| `identities`  | `mixed`        |             |          |
| `state_id`    | `null\|string` |             |          |

### Returns

| Name       | Type     |
| ---------- | -------- |
| `username` | `string` |

## `/api/identity/selectIdentity/`

### Description

Entry point for switching between associated identities for a user

### Parameters

| Name              | Type           | Description | Required |
| ----------------- | -------------- | ----------- | -------- |
| `usernameOrEmail` | `string`       |             | ✓        |
| `auth_token`      | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/identity/update/`

### Description

Entry point for Update an Identity API

### Parameters

| Name                | Type           | Description | Required |
| ------------------- | -------------- | ----------- | -------- |
| `gender`            | `string`       |             | ✓        |
| `group_alias`       | `string`       |             | ✓        |
| `name`              | `string`       |             | ✓        |
| `original_username` | `string`       |             | ✓        |
| `school_name`       | `string`       |             | ✓        |
| `username`          | `string`       |             | ✓        |
| `country_id`        | `null\|string` |             |          |
| `identities`        | `mixed`        |             |          |
| `state_id`          | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/identity/updateIdentityTeam/`

### Description

Entry point for Update an Identity team API

### Parameters

| Name                | Type           | Description | Required |
| ------------------- | -------------- | ----------- | -------- |
| `gender`            | `string`       |             | ✓        |
| `group_alias`       | `string`       |             | ✓        |
| `name`              | `string`       |             | ✓        |
| `original_username` | `string`       |             | ✓        |
| `school_name`       | `string`       |             | ✓        |
| `username`          | `string`       |             | ✓        |
| `country_id`        | `null\|string` |             |          |
| `identities`        | `mixed`        |             |          |
| `state_id`          | `null\|string` |             |          |

### Returns

_Nothing_

# Notification

NotificationController

## `/api/notification/myList/`

### Description

Returns a list of unread notifications for user

### Returns

| Name            | Type                       |
| --------------- | -------------------------- |
| `notifications` | `List[types.Notification]` |

## `/api/notification/readNotifications/`

### Description

Updates notifications as read in database

### Parameters

| Name            | Type    | Description | Required |
| --------------- | ------- | ----------- | -------- |
| `notifications` | `mixed` |             |          |

### Returns

_Nothing_

# Problem

ProblemsController

## `/api/problem/addAdmin/`

### Description

Adds an admin to a problem

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `problem_alias`   | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/addGroupAdmin/`

### Description

Adds a group admin to a problem

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `group`         | `string` |             | ✓        |
| `problem_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/addTag/`

### Description

Adds a tag to a problem

### Parameters

| Name            | Type         | Description | Required |
| --------------- | ------------ | ----------- | -------- |
| `name`          | `string`     |             | ✓        |
| `problem_alias` | `string`     |             | ✓        |
| `public`        | `bool\|null` |             |          |

### Returns

| Name   | Type     |
| ------ | -------- |
| `name` | `string` |

## `/api/problem/adminList/`

### Description

Returns a list of problems where current user has admin rights (or is
the owner).

### Parameters

| Name        | Type           | Description | Required |
| ----------- | -------------- | ----------- | -------- |
| `page`      | `int`          |             | ✓        |
| `page_size` | `int`          |             | ✓        |
| `query`     | `null\|string` |             |          |

### Returns

| Name         | Type                          |
| ------------ | ----------------------------- |
| `pagerItems` | `List[types.PageItem]`        |
| `problems`   | `List[types.ProblemListItem]` |

## `/api/problem/admins/`

### Description

Returns all problem administrators

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |

### Returns

| Name           | Type                            |
| -------------- | ------------------------------- |
| `admins`       | `List[types.ProblemAdmin]`      |
| `group_admins` | `List[types.ProblemGroupAdmin]` |

## `/api/problem/bestScore/`

### Description

Returns the best score for a problem

### Parameters

| Name             | Type           | Description | Required |
| ---------------- | -------------- | ----------- | -------- |
| `contest_alias`  | `null\|string` |             |          |
| `problem_alias`  | `null\|string` |             |          |
| `problemset_id`  | `mixed`        |             |          |
| `statement_type` | `null\|string` |             |          |
| `username`       | `null\|string` |             |          |

### Returns

| Name    | Type     |
| ------- | -------- |
| `score` | `number` |

## `/api/problem/clarifications/`

### Description

Entry point for Problem clarifications API

### Parameters

| Name            | Type        | Description | Required |
| --------------- | ----------- | ----------- | -------- |
| `problem_alias` | `string`    |             | ✓        |
| `offset`        | `int\|null` |             |          |
| `rowcount`      | `int\|null` |             |          |

### Returns

| Name             | Type                        |
| ---------------- | --------------------------- |
| `clarifications` | `List[types.Clarification]` |

## `/api/problem/convertZipToCdp/`

### Description

Convert an uploaded ZIP file to CDP.

### Returns

| Name  | Type        |
| ----- | ----------- |
| `cdp` | `types.CDP` |

**`types.CDP` fields:**

| Name                      | Type                  | Required |
| ------------------------- | --------------------- | -------- |
| `casesStore`              | `types.CDPCasesStore` | ✓        |
| `problemCodeContent`      | `string`              | ✓        |
| `problemCodeExtension`    | `string`              | ✓        |
| `problemMarkdown`         | `string`              | ✓        |
| `problemName`             | `string`              | ✓        |
| `problemSolutionMarkdown` | `string`              | ✓        |

## `/api/problem/create/`

### Description

Create a new problem

### Parameters

| Name                      | Type           | Description | Required |
| ------------------------- | -------------- | ----------- | -------- |
| `problem_alias`           | `string`       |             | ✓        |
| `allow_user_add_tags`     | `bool\|null`   |             |          |
| `email_clarifications`    | `bool\|null`   |             |          |
| `extra_wall_time`         | `int\|null`    |             |          |
| `group_score_policy`      | `null\|string` |             |          |
| `input_limit`             | `int\|null`    |             |          |
| `languages`               | `null\|string` |             |          |
| `memory_limit`            | `int\|null`    |             |          |
| `output_limit`            | `int\|null`    |             |          |
| `overall_wall_time_limit` | `int\|null`    |             |          |
| `problem_level`           | `null\|string` |             |          |
| `selected_tags`           | `null\|string` |             |          |
| `show_diff`               | `null\|string` |             |          |
| `source`                  | `null\|string` |             |          |
| `time_limit`              | `int\|null`    |             |          |
| `title`                   | `null\|string` |             |          |
| `update_published`        | `null\|string` |             |          |
| `validator`               | `null\|string` |             |          |
| `validator_time_limit`    | `int\|null`    |             |          |
| `visibility`              | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/problem/delete/`

### Description

Removes a problem whether user is the creator

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/details/`

### Description

Entry point for Problem Details API

### Parameters

| Name                      | Type           | Description | Required |
| ------------------------- | -------------- | ----------- | -------- |
| `problem_alias`           | `string`       |             | ✓        |
| `contest_alias`           | `null\|string` |             |          |
| `lang`                    | `null\|string` |             |          |
| `prevent_problemset_open` | `bool\|null`   |             |          |
| `problemset_id`           | `int\|null`    |             |          |
| `show_solvers`            | `bool\|null`   |             |          |
| `statement_type`          | `null\|string` |             |          |

### Returns

```typescript
types.ProblemDetails;
```

## `/api/problem/list/`

### Description

List of public and user's private problems

### Parameters

| Name                    | Type                                                                                                                               | Description | Required |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- | -------- |
| `difficulty`            | `null\|string`                                                                                                                     |             |          |
| `difficulty_range`      | `null\|string`                                                                                                                     |             |          |
| `language`              | `''\|'all'\|'en'\|'es'\|'pt'\|null`                                                                                                |             |          |
| `level`                 | `null\|string`                                                                                                                     |             |          |
| `max_difficulty`        | `int\|null`                                                                                                                        |             |          |
| `min_difficulty`        | `int\|null`                                                                                                                        |             |          |
| `min_visibility`        | `int\|null`                                                                                                                        |             |          |
| `offset`                | `int\|null`                                                                                                                        |             |          |
| `only_karel`            | `bool\|null`                                                                                                                       |             |          |
| `only_quality_seal`     | `bool\|null`                                                                                                                       |             |          |
| `order_by`              | `''\|'accepted'\|'creation_date'\|'difficulty'\|'points'\|'problem_id'\|'quality'\|'ratio'\|'score'\|'submissions'\|'title'\|null` |             |          |
| `page`                  | `int\|null`                                                                                                                        |             |          |
| `programming_languages` | `null\|string`                                                                                                                     |             |          |
| `query`                 | `null\|string`                                                                                                                     |             |          |
| `require_all_tags`      | `bool\|null`                                                                                                                       |             |          |
| `rowcount`              | `int\|null`                                                                                                                        |             |          |
| `solved_status`         | `'all'\|'attempted'\|'solved'\|'unsolved'\|null`                                                                                   |             |          |
| `some_tags`             | `bool\|null`                                                                                                                       |             |          |
| `sort_order`            | `''\|'asc'\|'desc'\|null`                                                                                                          |             |          |

### Returns

| Name      | Type                          |
| --------- | ----------------------------- |
| `results` | `List[types.ProblemListItem]` |
| `total`   | `number`                      |

## `/api/problem/listForTypeahead/`

### Description

List of public problems shown in the typeahead component

### Parameters

| Name          | Type        | Description | Required |
| ------------- | ----------- | ----------- | -------- |
| `query`       | `string`    |             | ✓        |
| `search_type` | `string`    |             | ✓        |
| `offset`      | `int\|null` |             |          |
| `rowcount`    | `int\|null` |             |          |

### Returns

| Name      | Type                   |
| --------- | ---------------------- |
| `results` | `List[types.ListItem]` |

## `/api/problem/myList/`

### Description

Gets a list of problems where current user is the owner

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `page`     | `int`          |             | ✓        |
| `query`    | `null\|string` |             |          |
| `rowcount` | `int\|null`    |             |          |

### Returns

| Name         | Type                          |
| ------------ | ----------------------------- |
| `pagerItems` | `List[types.PageItem]`        |
| `problems`   | `List[types.ProblemListItem]` |

## `/api/problem/randomKarelProblem/`

### Description

### Returns

| Name    | Type     |
| ------- | -------- |
| `alias` | `string` |

## `/api/problem/randomLanguageProblem/`

### Description

### Returns

| Name    | Type     |
| ------- | -------- |
| `alias` | `string` |

## `/api/problem/rejudge/`

### Description

Rejudge problem

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/removeAdmin/`

### Description

Removes an admin from a problem

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `problem_alias`   | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/removeGroupAdmin/`

### Description

Removes a group admin from a problem

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `group`         | `string` |             | ✓        |
| `problem_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/removeTag/`

### Description

Removes a tag from a contest

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `name`          | `string` |             | ✓        |
| `problem_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/problem/runs/`

### Description

Entry point for Problem runs API

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `execution`     | `null\|string` |             |          |
| `language`      | `null\|string` |             |          |
| `offset`        | `int\|null`    |             |          |
| `output`        | `null\|string` |             |          |
| `problem_alias` | `null\|string` |             |          |
| `rowcount`      | `int\|null`    |             |          |
| `show_all`      | `bool\|null`   |             |          |
| `status`        | `null\|string` |             |          |
| `username`      | `null\|string` |             |          |
| `verdict`       | `null\|string` |             |          |

### Returns

| Name        | Type              |
| ----------- | ----------------- |
| `runs`      | `List[types.Run]` |
| `totalRuns` | `number`          |

## `/api/problem/runsDiff/`

### Description

Return a report of which runs would change due to a version change.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `version`       | `string`       |             | ✓        |
| `problem_alias` | `null\|string` |             |          |

### Returns

| Name   | Type                   |
| ------ | ---------------------- |
| `diff` | `List[types.RunsDiff]` |

## `/api/problem/selectVersion/`

### Description

Change the version of the problem.

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `commit`           | `null\|string` |             |          |
| `problem_alias`    | `null\|string` |             |          |
| `update_published` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/problem/solution/`

### Description

Returns the solution for a problem if conditions are satisfied.

### Parameters

| Name              | Type           | Description | Required |
| ----------------- | -------------- | ----------- | -------- |
| `contest_alias`   | `null\|string` |             |          |
| `forfeit_problem` | `bool\|null`   |             |          |
| `lang`            | `null\|string` |             |          |
| `problem_alias`   | `null\|string` |             |          |
| `problemset_id`   | `mixed`        |             |          |
| `statement_type`  | `null\|string` |             |          |

### Returns

| Name       | Type                     |
| ---------- | ------------------------ |
| `solution` | `types.ProblemStatement` |

**`types.ProblemStatement` structure:**

```typescript
{
  images: {
  [key: string]: string;
};
  language: string;
  markdown: string;
  sources: {
  [key: string]: string;
};
}
```

## `/api/problem/stats/`

### Description

Stats of a problem

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |

### Returns

| Name             | Type                         |
| ---------------- | ---------------------------- |
| `cases_stats`    | `{ [key: string]: number; }` |
| `pending_runs`   | `List[string]`               |
| `total_runs`     | `number`                     |
| `verdict_counts` | `{ [key: string]: number; }` |

## `/api/problem/tags/`

### Description

Returns every tag associated to a given problem.

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |
| `include_voted` | `mixed`  |             |          |

### Returns

| Name   | Type                                       |
| ------ | ------------------------------------------ |
| `tags` | `List[{ name: string; public: boolean; }]` |

## `/api/problem/update/`

### Description

Update problem contents

### Parameters

| Name                      | Type           | Description | Required |
| ------------------------- | -------------- | ----------- | -------- |
| `message`                 | `string`       |             | ✓        |
| `problem_alias`           | `string`       |             | ✓        |
| `redirect`                | `bool\|string` |             | ✓        |
| `allow_user_add_tags`     | `bool\|null`   |             |          |
| `email_clarifications`    | `bool\|null`   |             |          |
| `extra_wall_time`         | `int\|null`    |             |          |
| `group_score_policy`      | `null\|string` |             |          |
| `input_limit`             | `int\|null`    |             |          |
| `languages`               | `null\|string` |             |          |
| `memory_limit`            | `int\|null`    |             |          |
| `output_limit`            | `int\|null`    |             |          |
| `overall_wall_time_limit` | `int\|null`    |             |          |
| `problem_level`           | `null\|string` |             |          |
| `selected_tags`           | `null\|string` |             |          |
| `show_diff`               | `null\|string` |             |          |
| `source`                  | `null\|string` |             |          |
| `time_limit`              | `int\|null`    |             |          |
| `title`                   | `null\|string` |             |          |
| `update_published`        | `null\|string` |             |          |
| `validator`               | `null\|string` |             |          |
| `validator_time_limit`    | `int\|null`    |             |          |
| `visibility`              | `null\|string` |             |          |

### Returns

| Name       | Type      |
| ---------- | --------- |
| `rejudged` | `boolean` |

## `/api/problem/updateProblemLevel/`

### Description

Updates the problem level of a problem

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `problem_alias` | `string`       |             | ✓        |
| `level_tag`     | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/problem/updateSolution/`

### Description

Updates problem solution only

### Parameters

| Name                      | Type           | Description | Required |
| ------------------------- | -------------- | ----------- | -------- |
| `message`                 | `string`       |             | ✓        |
| `problem_alias`           | `string`       |             | ✓        |
| `solution`                | `string`       |             | ✓        |
| `allow_user_add_tags`     | `bool\|null`   |             |          |
| `email_clarifications`    | `bool\|null`   |             |          |
| `extra_wall_time`         | `int\|null`    |             |          |
| `group_score_policy`      | `null\|string` |             |          |
| `input_limit`             | `int\|null`    |             |          |
| `lang`                    | `null\|string` |             |          |
| `languages`               | `null\|string` |             |          |
| `memory_limit`            | `int\|null`    |             |          |
| `output_limit`            | `int\|null`    |             |          |
| `overall_wall_time_limit` | `int\|null`    |             |          |
| `problem_level`           | `null\|string` |             |          |
| `selected_tags`           | `null\|string` |             |          |
| `show_diff`               | `null\|string` |             |          |
| `source`                  | `null\|string` |             |          |
| `time_limit`              | `int\|null`    |             |          |
| `title`                   | `null\|string` |             |          |
| `update_published`        | `null\|string` |             |          |
| `validator`               | `null\|string` |             |          |
| `validator_time_limit`    | `int\|null`    |             |          |
| `visibility`              | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/problem/updateStatement/`

### Description

Updates problem statement only

### Parameters

| Name                      | Type           | Description | Required |
| ------------------------- | -------------- | ----------- | -------- |
| `lang`                    | `string`       |             | ✓        |
| `message`                 | `string`       |             | ✓        |
| `problem_alias`           | `string`       |             | ✓        |
| `statement`               | `string`       |             | ✓        |
| `allow_user_add_tags`     | `bool\|null`   |             |          |
| `email_clarifications`    | `bool\|null`   |             |          |
| `extra_wall_time`         | `int\|null`    |             |          |
| `group_score_policy`      | `null\|string` |             |          |
| `input_limit`             | `int\|null`    |             |          |
| `languages`               | `null\|string` |             |          |
| `memory_limit`            | `int\|null`    |             |          |
| `output_limit`            | `int\|null`    |             |          |
| `overall_wall_time_limit` | `int\|null`    |             |          |
| `problem_level`           | `null\|string` |             |          |
| `selected_tags`           | `null\|string` |             |          |
| `show_diff`               | `null\|string` |             |          |
| `source`                  | `null\|string` |             |          |
| `time_limit`              | `int\|null`    |             |          |
| `title`                   | `null\|string` |             |          |
| `update_published`        | `null\|string` |             |          |
| `validator`               | `null\|string` |             |          |
| `validator_time_limit`    | `int\|null`    |             |          |
| `visibility`              | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/problem/versions/`

### Description

Entry point for Problem Versions API

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `problem_alias` | `null\|string` |             |          |
| `problemset_id` | `int\|null`    |             |          |

### Returns

| Name        | Type                         |
| ----------- | ---------------------------- |
| `log`       | `List[types.ProblemVersion]` |
| `published` | `string`                     |

# ProblemBookmark

ProblemBookmarkController

## `/api/problemBookmark/exists/`

### Description

Check if a problem is bookmarked by the current user

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |

### Returns

| Name         | Type      |
| ------------ | --------- |
| `bookmarked` | `boolean` |

## `/api/problemBookmark/list/`

### Description

Get list of bookmarked problems for the current user

### Returns

| Name       | Type                          |
| ---------- | ----------------------------- |
| `problems` | `List[types.BookmarkProblem]` |
| `total`    | `number`                      |

## `/api/problemBookmark/toggle/`

### Description

Toggle a bookmark for the current user

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `problem_alias` | `string` |             | ✓        |

### Returns

| Name         | Type      |
| ------------ | --------- |
| `bookmarked` | `boolean` |

# ProblemForfeited

ProblemForfeitedController

## `/api/problemForfeited/getCounts/`

### Description

Returns the number of solutions allowed
and the number of solutions already seen

### Returns

| Name      | Type     |
| --------- | -------- |
| `allowed` | `number` |
| `seen`    | `number` |

# Problemset

## `/api/problemset/details/`

### Description

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `assignment`    | `string`       |             | ✓        |
| `contest_alias` | `string`       |             | ✓        |
| `course`        | `string`       |             | ✓        |
| `problemset_id` | `int`          |             | ✓        |
| `auth_token`    | `mixed`        |             |          |
| `token`         | `null\|string` |             |          |
| `tokens`        | `mixed`        |             |          |

### Returns

```typescript
types.Problemset;
```

## `/api/problemset/scoreboard/`

### Description

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `assignment`    | `string` |             | ✓        |
| `contest_alias` | `string` |             | ✓        |
| `course`        | `string` |             | ✓        |
| `problemset_id` | `int`    |             | ✓        |
| `auth_token`    | `mixed`  |             |          |
| `token`         | `mixed`  |             |          |
| `tokens`        | `mixed`  |             |          |

### Returns

```typescript
types.Scoreboard;
```

## `/api/problemset/scoreboardEvents/`

### Description

Returns the Scoreboard events

### Parameters

| Name            | Type     | Description | Required |
| --------------- | -------- | ----------- | -------- |
| `assignment`    | `string` |             | ✓        |
| `contest_alias` | `string` |             | ✓        |
| `course`        | `string` |             | ✓        |
| `problemset_id` | `int`    |             | ✓        |
| `auth_token`    | `mixed`  |             |          |
| `token`         | `mixed`  |             |          |
| `tokens`        | `mixed`  |             |          |

### Returns

| Name     | Type                          |
| -------- | ----------------------------- |
| `events` | `List[types.ScoreboardEvent]` |

# QualityNomination

QualityNominationController

## `/api/qualityNomination/create/`

### Description

Creates a new QualityNomination

There are three ways in which users can interact with this:

# Suggestion

A user that has already solved a problem can make suggestions about a
problem. This expects the `nomination` field to be `suggestion` and the
`contents` field should be a JSON blob with at least one the following fields:

- `difficulty`: (Optional) A number in the range [0-4] indicating the
  difficulty of the problem.
- `quality`: (Optional) A number in the range [0-4] indicating the quality
  of the problem.
- `tags`: (Optional) An array of tag names that will be added to the
  problem upon promotion.
- `before_ac`: (Optional) Boolean indicating if the suggestion has been sent
  before receiving an AC verdict for problem run.

# Quality tag

A reviewer could send this type of nomination to make the user marked as
a quality problem or not. The reviewer could also specify which category
is the one the problem belongs to. The 'contents' field should have the
following subfields:

- tag: The name of the tag corresponding to the category of the problem
- quality_seal: A boolean that if activated, means that the problem is a
  quality problem

# Promotion

A user that has already solved a problem can nominate it to be promoted
as a Quality Problem. This expects the `nomination` field to be
`promotion` and the `contents` field should be a JSON blob with the
following fields:

- `statements`: A dictionary of languages to objects that contain a
  `markdown` field, which is the markdown-formatted
  problem statement for that language.
- `source`: A URL or string clearly documenting the source or full name
  of original author of the problem.
- `tags`: An array of tag names that will be added to the problem upon
  promotion.

# Demotion

A demoted problem is banned, and cannot be un-banned or added to any new
problemsets. This expects the `nomination` field to be `demotion` and
the `contents` field should be a JSON blob with the following fields:

- `rationale`: A small text explaining the rationale for demotion.
- `reason`: One of `['duplicate', 'no-problem-statement', 'offensive', 'other', 'spam']`.
- `original`: If the `reason` is `duplicate`, the alias of the original
  problem.

# Dismissal

A user that has already solved a problem can dismiss suggestions. The
`contents` field is empty.

### Parameters

| Name            | Type                                                                | Description | Required |
| --------------- | ------------------------------------------------------------------- | ----------- | -------- |
| `contents`      | `string`                                                            |             | ✓        |
| `nomination`    | `'demotion'\|'dismissal'\|'promotion'\|'quality_tag'\|'suggestion'` |             | ✓        |
| `problem_alias` | `string`                                                            |             | ✓        |

### Returns

| Name                   | Type     |
| ---------------------- | -------- |
| `qualitynomination_id` | `number` |

## `/api/qualityNomination/details/`

### Description

Displays the details of a nomination. The user needs to be either the
nominator or a member of the reviewer group.

### Parameters

| Name                   | Type  | Description | Required |
| ---------------------- | ----- | ----------- | -------- |
| `qualitynomination_id` | `int` |             | ✓        |

### Returns

| Name                   | Type                                                                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `author`               | `{ name: string; username: string; }`                                                                                                                            |
| `contents`             | `{ before_ac?: boolean; difficulty?: number; quality?: number; rationale?: string; reason?: string; statements?: { [key: string]: string; }; tags?: string[]; }` |
| `nomination`           | `string`                                                                                                                                                         |
| `nomination_status`    | `string`                                                                                                                                                         |
| `nominator`            | `{ name: string; username: string; }`                                                                                                                            |
| `original_contents`    | `{ source: string; statements: { [key: string]: types.ProblemStatement; }; tags?: { name: string; source: string; }[]; }`                                        |
| `problem`              | `{ alias: string; title: string; }`                                                                                                                              |
| `qualitynomination_id` | `number`                                                                                                                                                         |
| `reviewer`             | `boolean`                                                                                                                                                        |
| `time`                 | `Date`                                                                                                                                                           |
| `votes`                | `List[{ time: Date; user: { name: string; username: string; }; vote: number; }]`                                                                                 |

## `/api/qualityNomination/list/`

### Description

### Parameters

| Name       | Type                                                             | Description | Required |
| ---------- | ---------------------------------------------------------------- | ----------- | -------- |
| `offset`   | `int`                                                            |             | ✓        |
| `rowcount` | `int`                                                            |             | ✓        |
| `column`   | `'author_username'\|'nominator_username'\|'problem_alias'\|null` |             |          |
| `query`    | `null\|string`                                                   |             |          |
| `status`   | `'all'\|'banned'\|'open'\|'resolved'\|'warning'\|null`           |             |          |

### Returns

| Name          | Type                             |
| ------------- | -------------------------------- |
| `nominations` | `List[types.NominationListItem]` |
| `pager_items` | `List[types.PageItem]`           |

## `/api/qualityNomination/myAssignedList/`

### Description

Displays the nominations that this user has been assigned.

### Parameters

| Name        | Type  | Description | Required |
| ----------- | ----- | ----------- | -------- |
| `page`      | `int` |             | ✓        |
| `page_size` | `int` |             | ✓        |

### Returns

| Name          | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `nominations` | `List[{ author: { name: string; username: string; }; contents?: { before_ac?: boolean; difficulty?: number; quality?: number; rationale?: string; reason?: string; statements?: { [key: string]: string; }; tags?: string[]; }; nomination: string; nominator: { name: string; username: string; }; problem: { alias: string; title: string; }; qualitynomination_id: number; status: string; time: Date; votes: { time: Date; user: { name: string; username: string; }; vote: number; }[]; }]` |

## `/api/qualityNomination/myList/`

### Description

### Parameters

| Name       | Type  | Description | Required |
| ---------- | ----- | ----------- | -------- |
| `offset`   | `int` |             | ✓        |
| `rowcount` | `int` |             | ✓        |

### Returns

| Name          | Type                             |
| ------------- | -------------------------------- |
| `nominations` | `List[types.NominationListItem]` |
| `pager_items` | `List[types.PageItem]`           |

## `/api/qualityNomination/resolve/`

### Description

Marks a problem of a nomination (only the demotion type supported for now) as (resolved, banned, warning).

### Parameters

| Name                   | Type                                      | Description | Required |
| ---------------------- | ----------------------------------------- | ----------- | -------- |
| `problem_alias`        | `string`                                  |             | ✓        |
| `qualitynomination_id` | `int`                                     |             | ✓        |
| `rationale`            | `string`                                  |             | ✓        |
| `status`               | `'banned'\|'open'\|'resolved'\|'warning'` |             | ✓        |
| `all`                  | `bool\|null`                              |             |          |

### Returns

_Nothing_

# Reset

## `/api/reset/create/`

### Description

Creates a reset operation, the first of two steps needed to reset a
password. The first step consist of sending an email to the user with
instructions to reset he's password, if and only if the email is valid.

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `email` | `string` |             | ✓        |

### Returns

| Name      | Type     |
| --------- | -------- |
| `message` | `string` |
| `token`   | `string` |

## `/api/reset/generateToken/`

### Description

Creates a reset operation, support team members can generate a valid
token and then they can send it to end user

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `email` | `string` |             | ✓        |

### Returns

| Name    | Type     |
| ------- | -------- |
| `link`  | `string` |
| `token` | `string` |

## `/api/reset/update/`

### Description

Updates the password of a given user, this is the second and last step
in order to reset the password. This operation is done if and only if
the correct parameters are supplied.

### Parameters

| Name                    | Type     | Description | Required |
| ----------------------- | -------- | ----------- | -------- |
| `email`                 | `string` |             | ✓        |
| `password`              | `string` |             | ✓        |
| `password_confirmation` | `string` |             | ✓        |
| `reset_token`           | `string` |             | ✓        |

### Returns

| Name      | Type     |
| --------- | -------- |
| `message` | `string` |

# Run

RunController

## `/api/run/counts/`

### Description

Get total of last 6 months

### Returns

| Name    | Type                         |
| ------- | ---------------------------- |
| `ac`    | `{ [key: string]: number; }` |
| `total` | `{ [key: string]: number; }` |

## `/api/run/create/`

### Description

Create a new run

### Parameters

| Name            | Type           | Description                                         | Required |
| --------------- | -------------- | --------------------------------------------------- | -------- |
| `language`      | `string`       | Programming language used for the solution          | ✓        |
| `problem_alias` | `string`       | Alias of the problem                                | ✓        |
| `source`        | `string`       | Source code of the solution                         | ✓        |
| `contest_alias` | `null\|string` | Alias of the contest                                |          |
| `problemset_id` | `int\|null`    | ID of the problemset associated with the submission |          |

### Returns

| Name                      | Type     |
| ------------------------- | -------- |
| `guid`                    | `string` |
| `nextSubmissionTimestamp` | `Date`   |
| `submission_deadline`     | `Date`   |
| `submit_delay`            | `number` |

## `/api/run/details/`

### Description

Gets the details of a run. Includes admin details if admin.

### Parameters

| Name        | Type     | Description             | Required |
| ----------- | -------- | ----------------------- | -------- |
| `run_alias` | `string` | Alias (GUID) of the run | ✓        |

### Returns

```typescript
types.RunDetails;
```

## `/api/run/disqualify/`

### Description

Disqualify one or more submissions based on the received parameters:

- When a run_alias is provided, it will only disqualify a single
  submission.
- When run_alias is not provided, both the username and the contest_alias
  are required.
- If a problem_alias is provided, all submissions belonging to the user
  for this problem and contest will be disqualified.
- If a problem_alias is not provided, all submissions belonging to the
  user in this contest will be disqualified.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `contest_alias` | `null\|string` |             |          |
| `problem_alias` | `null\|string` |             |          |
| `run_alias`     | `null\|string` |             |          |
| `username`      | `null\|string` |             |          |

### Returns

| Name   | Type                                        |
| ------ | ------------------------------------------- |
| `runs` | `List[{ guid: string; username: string; }]` |

## `/api/run/execute/`

### Description

Get the next execution timestamp for a specific problemset:

- Contest
- Virtual contest
- Practice contest
- Course

### Returns

| Name                     | Type   |
| ------------------------ | ------ |
| `nextExecutionTimestamp` | `Date` |

## `/api/run/executeForIDE/`

### Description

Get the next execution timestamp, no user session required, as the IDE
runs independently.

### Returns

| Name                     | Type   |
| ------------------------ | ------ |
| `nextExecutionTimestamp` | `Date` |

## `/api/run/getSubmissionFeedback/`

### Description

Get all the comments related to a submission feedback

### Parameters

| Name        | Type     | Description | Required |
| ----------- | -------- | ----------- | -------- |
| `run_alias` | `string` |             | ✓        |

### Returns

```typescript
types.SubmissionFeedback[]
```

## `/api/run/list/`

### Description

Gets a list of latest runs overall

### Parameters

| Name            | Type                                                                                                                                                                                                                      | Description                                                           | Required |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------- |
| `offset`        | `int`                                                                                                                                                                                                                     | Number of runs to skip before returning results (used for pagination) | ✓        |
| `problem_alias` | `string`                                                                                                                                                                                                                  | Alias of the problem                                                  | ✓        |
| `rowcount`      | `int`                                                                                                                                                                                                                     | Maximum number of runs to return                                      | ✓        |
| `username`      | `string`                                                                                                                                                                                                                  | Filter runs by the user who submitted them                            | ✓        |
| `language`      | `'c11-clang'\|'c11-gcc'\|'cat'\|'cpp11-clang'\|'cpp11-gcc'\|'cpp17-clang'\|'cpp17-gcc'\|'cpp20-clang'\|'cpp20-gcc'\|'cs'\|'go'\|'hs'\|'java'\|'js'\|'kj'\|'kp'\|'rk'\|'kt'\|'lua'\|'pas'\|'py2'\|'py3'\|'rb'\|'rs'\|null` | Filter runs by programming language                                   |          |
| `status`        | `'compiling'\|'new'\|'ready'\|'running'\|'waiting'\|null`                                                                                                                                                                 | Filter runs by grading status                                         |          |
| `verdict`       | `'AC'\|'CE'\|'JE'\|'MLE'\|'NO-AC'\|'OLE'\|'PA'\|'RFE'\|'RTE'\|'TLE'\|'VE'\|'WA'\|null`                                                                                                                                    | Filter runs by the judge's verdict                                    |          |

### Returns

| Name        | Type              |
| ----------- | ----------------- |
| `runs`      | `List[types.Run]` |
| `totalRuns` | `number`          |

## `/api/run/rejudge/`

### Description

Re-sends a problem to Grader.

### Parameters

| Name        | Type         | Description | Required |
| ----------- | ------------ | ----------- | -------- |
| `run_alias` | `string`     |             | ✓        |
| `debug`     | `bool\|null` |             |          |

### Returns

_Nothing_

## `/api/run/requalify/`

### Description

Requalify a submission previously disqualified

### Parameters

| Name        | Type     | Description | Required |
| ----------- | -------- | ----------- | -------- |
| `run_alias` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/run/source/`

### Description

Given the run alias, returns the source code and any compile errors if any
Used in the arena, any contestant can view its own codes and compile errors

### Parameters

| Name        | Type     | Description             | Required |
| ----------- | -------- | ----------------------- | -------- |
| `run_alias` | `string` | Alias (GUID) of the run | ✓        |

### Returns

| Name            | Type                                                                                                                                                                                                                                                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `compile_error` | `string`                                                                                                                                                                                                                                                                                                                         |
| `details`       | `{ compile_meta?: { [key: string]: types.RunMetadata; }; contest_score: number; groups?: { cases: types.CaseResult[]; contest_score: number; group: string; max_score: number; score: number; }[]; judged_by: string; max_score?: number; memory?: number; score: number; time?: number; verdict: string; wall_time?: number; }` |
| `source`        | `string`                                                                                                                                                                                                                                                                                                                         |

## `/api/run/status/`

### Description

Get basic details of a run

### Parameters

| Name        | Type           | Description | Required |
| ----------- | -------------- | ----------- | -------- |
| `run_alias` | `string`       |             | ✓        |
| `username`  | `null\|string` |             |          |

### Returns

```typescript
types.Run;
```

# School

SchoolController

## `/api/school/create/`

### Description

Api to create new school

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `name`       | `string`       |             | ✓        |
| `country_id` | `null\|string` |             |          |
| `state_id`   | `null\|string` |             |          |

### Returns

| Name        | Type     |
| ----------- | -------- |
| `school_id` | `number` |

## `/api/school/list/`

### Description

Gets a list of schools

### Parameters

| Name    | Type           | Description | Required |
| ------- | -------------- | ----------- | -------- |
| `query` | `null\|string` |             |          |
| `term`  | `null\|string` |             |          |

### Returns

| Name      | Type                         |
| --------- | ---------------------------- |
| `results` | `List[types.SchoolListItem]` |

## `/api/school/selectSchoolOfTheMonth/`

### Description

Selects a certain school as school of the month

### Parameters

| Name        | Type  | Description | Required |
| ----------- | ----- | ----------- | -------- |
| `school_id` | `int` |             | ✓        |

### Returns

_Nothing_

# Scoreboard

ScoreboardController

## `/api/scoreboard/refresh/`

### Description

Returns a list of contests

### Parameters

| Name           | Type           | Description | Required |
| -------------- | -------------- | ----------- | -------- |
| `alias`        | `string`       |             | ✓        |
| `course_alias` | `null\|string` |             |          |
| `token`        | `mixed`        |             |          |

### Returns

_Nothing_

# Session

Session controller handles sessions.

## `/api/session/currentSession/`

### Description

Returns information about current session. In order to avoid one full
server roundtrip (about ~100msec on each pageload), it also returns the
current time to be able to calculate the time delta between the
contestant's machine and the server.

### Parameters

| Name         | Type           | Description | Required |
| ------------ | -------------- | ----------- | -------- |
| `auth_token` | `null\|string` |             |          |

### Returns

| Name      | Type                   |
| --------- | ---------------------- |
| `session` | `types.CurrentSession` |

**`types.CurrentSession` fields:**

| Name                         | Type                             | Required |
| ---------------------------- | -------------------------------- | -------- |
| `apiTokenId`                 | `number`                         |          |
| `api_tokens`                 | `List[types.ApiToken]`           | ✓        |
| `associated_identities`      | `List[types.AssociatedIdentity]` | ✓        |
| `auth_token`                 | `string`                         |          |
| `cacheKey`                   | `string`                         |          |
| `classname`                  | `string`                         | ✓        |
| `email`                      | `string`                         |          |
| `identity`                   | `dao.Identities`                 |          |
| `is_admin`                   | `boolean`                        | ✓        |
| `is_under_13_user`           | `boolean`                        | ✓        |
| `loginIdentity`              | `dao.Identities`                 |          |
| `mentor_can_choose_coder`    | `boolean`                        | ✓        |
| `user`                       | `dao.Users`                      |          |
| `user_verification_deadline` | `Date`                           |          |
| `valid`                      | `boolean`                        | ✓        |

| `time` | `number` |

# Submission

SubmissionController

## `/api/submission/list/`

### Description

Returns a list of submissions in the last 24 hours
for given page and username.

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `page`     | `int\|null`    |             |          |
| `pageSize` | `int\|null`    |             |          |
| `username` | `string\|null` |             |          |

### Returns

| Name          | Type                     |
| ------------- | ------------------------ |
| `submissions` | `List[types.Submission]` |

## `/api/submission/setFeedback/`

### Description

Updates the admin feedback for a submission or creates the request feedback,
also it creates a notification

### Parameters

| Name                     | Type        | Description | Required |
| ------------------------ | ----------- | ----------- | -------- |
| `assignment_alias`       | `string`    |             | ✓        |
| `course_alias`           | `string`    |             | ✓        |
| `feedback`               | `string`    |             | ✓        |
| `guid`                   | `string`    |             | ✓        |
| `range_bytes_end`        | `int\|null` |             |          |
| `range_bytes_start`      | `int\|null` |             |          |
| `submission_feedback_id` | `int\|null` |             |          |

### Returns

| Name                       | Type                           |
| -------------------------- | ------------------------------ |
| `submissionFeedback`       | `dao.SubmissionFeedback`       |
| `submissionFeedbackThread` | `dao.SubmissionFeedbackThread` |

## `/api/submission/setFeedbackList/`

### Description

Updates the admin feedback for a submission or creates the request feedback,
also it creates a notification

### Parameters

| Name               | Type           | Description | Required |
| ------------------ | -------------- | ----------- | -------- |
| `assignment_alias` | `string`       |             | ✓        |
| `course_alias`     | `string`       |             | ✓        |
| `feedback_list`    | `string`       |             | ✓        |
| `guid`             | `string`       |             | ✓        |
| `feedback`         | `null\|string` |             |          |

### Returns

_Nothing_

# Tag

TagController

## `/api/tag/frequentTags/`

### Description

Return most frequent public tags of a certain level

### Parameters

| Name           | Type     | Description | Required |
| -------------- | -------- | ----------- | -------- |
| `problemLevel` | `string` |             | ✓        |
| `rows`         | `int`    |             | ✓        |

### Returns

| Name            | Type                              |
| --------------- | --------------------------------- |
| `frequent_tags` | `List[types.TagWithProblemCount]` |

## `/api/tag/list/`

### Description

Gets a list of tags

### Parameters

| Name    | Type           | Description | Required |
| ------- | -------------- | ----------- | -------- |
| `query` | `null\|string` |             |          |
| `term`  | `null\|string` |             |          |

### Returns

```typescript
{
  name: string;
}
[];
```

# TeamsGroup

TeamsGroupController

## `/api/teamsGroup/addMembers/`

### Description

Add one or more users to a given team

### Parameters

| Name               | Type     | Description                    | Required |
| ------------------ | -------- | ------------------------------ | -------- |
| `team_group_alias` | `string` | The username of the team.      | ✓        |
| `usernames`        | `string` | Username of all members to add | ✓        |

### Returns

_Nothing_

## `/api/teamsGroup/create/`

### Description

New team group

### Parameters

| Name                  | Type        | Description | Required |
| --------------------- | ----------- | ----------- | -------- |
| `alias`               | `string`    |             | ✓        |
| `description`         | `string`    |             | ✓        |
| `name`                | `string`    |             | ✓        |
| `numberOfContestants` | `int\|null` |             |          |

### Returns

_Nothing_

## `/api/teamsGroup/details/`

### Description

Details of a team group

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `team_group_alias` | `string` |             | ✓        |

### Returns

| Name         | Type               |
| ------------ | ------------------ |
| `team_group` | `types.TeamsGroup` |

**`types.TeamsGroup` fields:**

| Name          | Type      | Required |
| ------------- | --------- | -------- |
| `alias`       | `string`  | ✓        |
| `archived`    | `boolean` | ✓        |
| `create_time` | `Date`    | ✓        |
| `description` | `string`  |          |
| `name`        | `string`  | ✓        |

## `/api/teamsGroup/list/`

### Description

Gets a list of teams groups. This returns an array instead of an object
since it is used by typeahead.

### Parameters

| Name    | Type           | Description | Required |
| ------- | -------------- | ----------- | -------- |
| `query` | `null\|string` |             |          |

### Returns

```typescript
types.ListItem[]
```

## `/api/teamsGroup/removeMember/`

### Description

Remove an existing team member of a teams group

### Parameters

| Name               | Type     | Description                    | Required |
| ------------------ | -------- | ------------------------------ | -------- |
| `team_group_alias` | `string` | The username of the team       | ✓        |
| `username`         | `string` | The username of user to remove | ✓        |

### Returns

_Nothing_

## `/api/teamsGroup/removeTeam/`

### Description

Remove team from teams group

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `team_group_alias` | `string` |             | ✓        |
| `usernameOrEmail`  | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/teamsGroup/teams/`

### Description

Teams of a teams group

### Parameters

| Name               | Type     | Description | Required |
| ------------------ | -------- | ----------- | -------- |
| `team_group_alias` | `string` |             | ✓        |

### Returns

| Name         | Type                   |
| ------------ | ---------------------- |
| `identities` | `List[types.Identity]` |

## `/api/teamsGroup/teamsMembers/`

### Description

Get a list of team members of a teams group

### Parameters

| Name               | Type     | Description               | Required |
| ------------------ | -------- | ------------------------- | -------- |
| `page`             | `int`    |                           | ✓        |
| `page_size`        | `int`    |                           | ✓        |
| `team_group_alias` | `string` | The username of the team. | ✓        |

### Returns

| Name         | Type                     |
| ------------ | ------------------------ |
| `pageNumber` | `number`                 |
| `teamsUsers` | `List[types.TeamMember]` |
| `totalRows`  | `number`                 |

## `/api/teamsGroup/update/`

### Description

Update an existing teams group

### Parameters

| Name                  | Type         | Description | Required |
| --------------------- | ------------ | ----------- | -------- |
| `alias`               | `string`     |             | ✓        |
| `description`         | `string`     |             | ✓        |
| `name`                | `string`     |             | ✓        |
| `archived`            | `bool\|null` |             |          |
| `numberOfContestants` | `int\|null`  |             |          |

### Returns

_Nothing_

# Time

TimeController

Used by arena to sync time between client and server from time to time

## `/api/time/get/`

### Description

Entry point for /time API

### Returns

| Name   | Type     |
| ------ | -------- |
| `time` | `number` |

# User

UserController

## `/api/user/acceptPrivacyPolicy/`

### Description

Keeps a record of a user who accepts the privacy policy

### Parameters

| Name                    | Type           | Description | Required |
| ----------------------- | -------------- | ----------- | -------- |
| `privacy_git_object_id` | `string`       |             | ✓        |
| `statement_type`        | `string`       |             | ✓        |
| `username`              | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/user/addExperiment/`

### Description

Adds the experiment to the user.

### Parameters

| Name         | Type     | Description | Required |
| ------------ | -------- | ----------- | -------- |
| `experiment` | `string` |             | ✓        |
| `username`   | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/addGroup/`

### Description

Adds the identity to the group.

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `group` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/addRole/`

### Description

Adds the role to the user.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `role`     | `string` |             | ✓        |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/associateIdentity/`

### Description

Associates an identity to the logged user given the username

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `password` | `string` |             | ✓        |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/changePassword/`

### Description

Changes the password of a user

### Parameters

| Name             | Type           | Description | Required |
| ---------------- | -------------- | ----------- | -------- |
| `old_password`   | `string`       |             | ✓        |
| `username`       | `string`       |             | ✓        |
| `password`       | `null\|string` |             |          |
| `permission_key` | `mixed`        |             |          |

### Returns

_Nothing_

## `/api/user/coderOfTheMonth/`

### Description

Get coder of the month by trying to find it in the table using the first
day of the current month. If there's no coder of the month for the given
date, calculate it and save it.

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `category` | `mixed`        |             |          |
| `date`     | `null\|string` |             |          |

### Returns

| Name        | Type                |
| ----------- | ------------------- |
| `coderinfo` | `types.UserProfile` |

**`types.UserProfile` fields:**

| Name                        | Type      | Required |
| --------------------------- | --------- | -------- |
| `birth_date`                | `Date`    |          |
| `classname`                 | `string`  | ✓        |
| `country`                   | `string`  | ✓        |
| `country_id`                | `string`  |          |
| `email`                     | `string`  |          |
| `gender`                    | `string`  |          |
| `graduation_date`           | `Date`    |          |
| `gravatar_92`               | `string`  | ✓        |
| `has_competitive_objective` | `boolean` |          |
| `has_learning_objective`    | `boolean` |          |
| `has_scholar_objective`     | `boolean` |          |
| `has_teaching_objective`    | `boolean` |          |
| `hide_problem_tags`         | `boolean` | ✓        |
| `is_own_profile`            | `boolean` | ✓        |
| `is_private`                | `boolean` | ✓        |
| `locale`                    | `string`  | ✓        |
| `name`                      | `string`  |          |
| `preferred_language`        | `string`  |          |
| `scholar_degree`            | `string`  |          |
| `school`                    | `string`  |          |
| `school_id`                 | `number`  |          |
| `state`                     | `string`  |          |
| `state_id`                  | `string`  |          |
| `username`                  | `string`  |          |
| `verified`                  | `boolean` | ✓        |

## `/api/user/coderOfTheMonthList/`

### Description

Returns the list of coders of the month

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `category` | `mixed`        |             |          |
| `date`     | `null\|string` |             |          |

### Returns

| Name     | Type                        |
| -------- | --------------------------- |
| `coders` | `types.CoderOfTheMonthList` |

**`types.CoderOfTheMonthList` fields:**

| Name              | Type     | Required |
| ----------------- | -------- | -------- |
| `classname`       | `string` | ✓        |
| `country_id`      | `string` | ✓        |
| `date`            | `string` | ✓        |
| `gravatar_32`     | `string` | ✓        |
| `problems_solved` | `number` |          |
| `score`           | `number` |          |
| `username`        | `string` | ✓        |

## `/api/user/compare/`

### Description

Compare two users' profiles and stats

### Parameters

| Name        | Type           | Description | Required |
| ----------- | -------------- | ----------- | -------- |
| `username1` | `null\|string` |             |          |
| `username2` | `null\|string` |             |          |

### Returns

| Name    | Type                    |
| ------- | ----------------------- |
| `user1` | `types.UserCompareData` |

**`types.UserCompareData` fields:**

| Name                  | Type                    | Required |
| --------------------- | ----------------------- | -------- |
| `contestsCount`       | `number`                |          |
| `profile`             | `types.UserProfileInfo` | ✓        |
| `solvedProblemsCount` | `number`                |          |

| `user2` | `types.UserCompareData` |

**`types.UserCompareData` fields:**

| Name                  | Type                    | Required |
| --------------------- | ----------------------- | -------- |
| `contestsCount`       | `number`                |          |
| `profile`             | `types.UserProfileInfo` | ✓        |
| `solvedProblemsCount` | `number`                |          |

## `/api/user/contestStats/`

### Description

Get Contests which a certain user has participated in

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name       | Type                        |
| ---------- | --------------------------- |
| `contests` | `types.UserProfileContests` |

**`types.UserProfileContests` type:**

```typescript
{ [key: string]: { data: types.ContestParticipated; place: number; }; }
```

An object with `string` keys and `{ data: types.ContestParticipated; place: number; }` values.

## `/api/user/create/`

### Description

Entry point for Create a User API

### Returns

| Name       | Type     |
| ---------- | -------- |
| `username` | `string` |

## `/api/user/createAPIToken/`

### Description

Creates a new API token associated with the user.

This token can be used to authenticate against the API in other calls
through the [HTTP `Authorization`
header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Authorization)
in the request:

```
Authorization: token 92d8c5a0eceef3c05f4149fc04b62bb2cd50d9c6
```

The following alternative syntax allows to specify an associated
identity:

```
Authorization: token Credential=92d8c5a0eceef3c05f4149fc04b62bb2cd50d9c6,Username=groupname:username
```

There is a limit of 1000 requests that can be done every hour, after
which point all requests will fail with [HTTP 429 Too Many
Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429).
The `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and
`X-RateLimit-Reset` response headers will be set whenever an API token
is used and will contain useful information about the limit to the
caller.

There is a limit of 5 API tokens that each user can have.

### Parameters

| Name   | Type     | Description                                                          | Required |
| ------ | -------- | -------------------------------------------------------------------- | -------- |
| `name` | `string` | A non-empty alphanumeric string. May contain underscores and dashes. | ✓        |

### Returns

| Name    | Type     |
| ------- | -------- |
| `token` | `string` |

## `/api/user/deleteConfirm/`

### Description

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `token`    | `string`       |             | ✓        |
| `username` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/user/deleteRequest/`

### Description

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name    | Type     |
| ------- | -------- |
| `token` | `string` |

## `/api/user/extraInformation/`

### Description

Gets extra information of the identity:

- last password change request
- verify status
- birth date to verify the user identity
- roles assigned to user

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

| Name              | Type           |
| ----------------- | -------------- |
| `birth_date`      | `Date`         |
| `email`           | `string`       |
| `last_login`      | `Date`         |
| `roles`           | `List[string]` |
| `username`        | `string`       |
| `verified`        | `boolean`      |
| `within_last_day` | `boolean`      |

## `/api/user/follow/`

### Description

Makes the current user follow the given user.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/followStatus/`

### Description

Gets the follow counters for the given user, plus whether the current
user follows them. Intended for rendering a profile's follow button.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `username` | `string` |             | ✓        |

### Returns

| Name             | Type      |
| ---------------- | --------- |
| `followersCount` | `number`  |
| `followingCount` | `number`  |
| `isFollowing`    | `boolean` |

## `/api/user/followers/`

### Description

Gets the users that follow the given user, most recent first.

### Parameters

| Name       | Type        | Description | Required |
| ---------- | ----------- | ----------- | -------- |
| `username` | `string`    |             | ✓        |
| `page`     | `null\|int` |             |          |
| `rowcount` | `null\|int` |             |          |

### Returns

| Name        | Type                     |
| ----------- | ------------------------ |
| `followers` | `List[types.FollowUser]` |
| `totalRows` | `number`                 |

## `/api/user/following/`

### Description

Gets the users the given user follows, most recent first.

### Parameters

| Name       | Type        | Description | Required |
| ---------- | ----------- | ----------- | -------- |
| `username` | `string`    |             | ✓        |
| `page`     | `null\|int` |             |          |
| `rowcount` | `null\|int` |             |          |

### Returns

| Name        | Type                     |
| ----------- | ------------------------ |
| `following` | `List[types.FollowUser]` |
| `totalRows` | `number`                 |

## `/api/user/generateGitToken/`

### Description

Generate a new gitserver token. This token can be used to authenticate
against the gitserver.

### Returns

| Name    | Type     |
| ------- | -------- |
| `token` | `string` |

## `/api/user/generateOmiUsers/`

### Description

### Parameters

| Name              | Type           | Description | Required |
| ----------------- | -------------- | ----------- | -------- |
| `auth_token`      | `string`       |             | ✓        |
| `contest_alias`   | `string`       |             | ✓        |
| `contest_type`    | `string`       |             | ✓        |
| `id`              | `string`       |             | ✓        |
| `old_password`    | `string`       |             | ✓        |
| `permission_key`  | `string`       |             | ✓        |
| `username`        | `string`       |             | ✓        |
| `change_password` | `mixed`        |             |          |
| `password`        | `null\|string` |             |          |
| `usernameOrEmail` | `null\|string` |             |          |

### Returns

```typescript
{ [key: string]: string; }
```

## `/api/user/lastPrivacyPolicyAccepted/`

### Description

Gets the last privacy policy accepted by user

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name          | Type      |
| ------------- | --------- |
| `hasAccepted` | `boolean` |

## `/api/user/list/`

### Description

Gets a list of users.

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `query`    | `null\|string` |             |          |
| `rowcount` | `null\|int`    |             |          |
| `term`     | `null\|string` |             |          |

### Returns

| Name      | Type                   |
| --------- | ---------------------- |
| `results` | `List[types.ListItem]` |

## `/api/user/listAPITokens/`

### Description

Returns a list of all the API tokens associated with the user.

### Returns

| Name     | Type                   |
| -------- | ---------------------- |
| `tokens` | `List[types.ApiToken]` |

## `/api/user/listAssociatedIdentities/`

### Description

Get the identities that have been associated to the logged user

### Returns

| Name         | Type                             |
| ------------ | -------------------------------- |
| `identities` | `List[types.AssociatedIdentity]` |

## `/api/user/listUnsolvedProblems/`

### Description

Get Problems unsolved by user

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name       | Type                  |
| ---------- | --------------------- |
| `problems` | `List[types.Problem]` |

## `/api/user/login/`

### Description

Exposes API /user/login
Expects in request:
user
password

### Parameters

| Name              | Type     | Description | Required |
| ----------------- | -------- | ----------- | -------- |
| `password`        | `string` |             | ✓        |
| `usernameOrEmail` | `string` |             | ✓        |

### Returns

| Name         | Type     |
| ------------ | -------- |
| `auth_token` | `string` |

## `/api/user/mailingListBackfill/`

### Description

Registers to the mailing list all users that have not been added before. Admin only

### Returns

| Name    | Type                          |
| ------- | ----------------------------- |
| `users` | `{ [key: string]: boolean; }` |

## `/api/user/problemsCreated/`

### Description

Get Problems created by user

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name       | Type                  |
| ---------- | --------------------- |
| `problems` | `List[types.Problem]` |

## `/api/user/problemsSolved/`

### Description

Get Problems solved by user

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name       | Type                  |
| ---------- | --------------------- |
| `problems` | `List[types.Problem]` |

## `/api/user/profile/`

### Description

Get general user info

### Parameters

| Name        | Type           | Description | Required |
| ----------- | -------------- | ----------- | -------- |
| `category`  | `mixed`        |             |          |
| `omit_rank` | `bool\|null`   |             |          |
| `username`  | `null\|string` |             |          |

### Returns

```typescript
types.UserProfileInfo;
```

## `/api/user/profileStatistics/`

### Description

Get profile statistics including solved problems by difficulty and tags distribution.

`tags` is the capped distribution: at most 10 entries, with every
remaining tag aggregated into a single 'Others' entry. `tagsFull` is
the complete distribution with no cap and no aggregation, so `tags` is
not simply a subset of `tagsFull`: the tail entries are merged into
the 'Others' entry instead of appearing on their own.

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |

### Returns

| Name         | Type                                                                  |
| ------------ | --------------------------------------------------------------------- |
| `attempting` | `number`                                                              |
| `difficulty` | `{ easy: number; hard: number; medium: number; unlabelled: number; }` |
| `solved`     | `number`                                                              |
| `tags`       | `List[types.TagDistribution]`                                         |
| `tagsFull`   | `List[types.TagDistribution]`                                         |

## `/api/user/removeExperiment/`

### Description

Removes the experiment from the user.

### Parameters

| Name         | Type     | Description | Required |
| ------------ | -------- | ----------- | -------- |
| `experiment` | `string` |             | ✓        |
| `username`   | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/removeGroup/`

### Description

Removes the user to the group.

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `group` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/removeRole/`

### Description

Removes the role from the user.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `role`     | `string` |             | ✓        |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/reportReadme/`

### Description

Reports the README of a user's profile.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/revokeAPIToken/`

### Description

Revokes an API token associated with the user.

### Parameters

| Name   | Type     | Description                                                          | Required |
| ------ | -------- | -------------------------------------------------------------------- | -------- |
| `name` | `string` | A non-empty alphanumeric string. May contain underscores and dashes. | ✓        |

### Returns

_Nothing_

## `/api/user/saveReadme/`

### Description

Saves (creates or updates) the README for the authenticated user's profile.

### Parameters

| Name     | Type           | Description | Required |
| -------- | -------------- | ----------- | -------- |
| `readme` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/user/selectCoderOfTheMonth/`

### Description

Selects coder of the month for next month.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `username` | `string` |             | ✓        |
| `category` | `mixed`  |             |          |

### Returns

_Nothing_

## `/api/user/stats/`

### Description

Get stats

### Parameters

| Name       | Type           | Description | Required |
| ---------- | -------------- | ----------- | -------- |
| `username` | `null\|string` |             |          |
| `year`     | `null\|string` |             |          |

### Returns

| Name      | Type                                                     |
| --------- | -------------------------------------------------------- |
| `heatmap` | `List[{ count: number; date: string; }]`                 |
| `runs`    | `List[{ date: string; runs: number; verdict: string; }]` |

## `/api/user/statusVerified/`

### Description

Gets verify status of a user

### Parameters

| Name    | Type     | Description | Required |
| ------- | -------- | ----------- | -------- |
| `email` | `string` |             | ✓        |

### Returns

| Name       | Type      |
| ---------- | --------- |
| `username` | `string`  |
| `verified` | `boolean` |

## `/api/user/unfollow/`

### Description

Makes the current user stop following the given user.

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/update/`

### Description

Update user profile

### Parameters

| Name                        | Type                                         | Description | Required |
| --------------------------- | -------------------------------------------- | ----------- | -------- |
| `birth_date`                | `string`                                     |             | ✓        |
| `country_id`                | `string`                                     |             | ✓        |
| `graduation_date`           | `string`                                     |             | ✓        |
| `locale`                    | `string`                                     |             | ✓        |
| `state_id`                  | `string`                                     |             | ✓        |
| `gender`                    | `'decline'\|'female'\|'male'\|'other'\|null` |             |          |
| `has_competitive_objective` | `bool\|null`                                 |             |          |
| `has_learning_objective`    | `bool\|null`                                 |             |          |
| `has_scholar_objective`     | `bool\|null`                                 |             |          |
| `has_teaching_objective`    | `bool\|null`                                 |             |          |
| `hide_problem_tags`         | `bool\|null`                                 |             |          |
| `is_private`                | `bool\|null`                                 |             |          |
| `name`                      | `null\|string`                               |             |          |
| `scholar_degree`            | `null\|string`                               |             |          |
| `school_id`                 | `int\|null`                                  |             |          |
| `school_name`               | `null\|string`                               |             |          |
| `username`                  | `null\|string`                               |             |          |

### Returns

_Nothing_

## `/api/user/updateBasicInfo/`

### Description

Update basic user profile info when logged with fb/gool

### Parameters

| Name       | Type     | Description | Required |
| ---------- | -------- | ----------- | -------- |
| `password` | `string` |             | ✓        |
| `username` | `string` |             | ✓        |

### Returns

_Nothing_

## `/api/user/updateMainEmail/`

### Description

Updates the main email of the current user

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `email`         | `string`       |             | ✓        |
| `originalEmail` | `null\|string` |             |          |

### Returns

_Nothing_

## `/api/user/validateFilter/`

### Description

Parses and validates a filter string to be used for event notification
filtering.

The Request must have a 'filter' key with comma-delimited URI paths
representing the resources the caller is interested in receiving events
for. If the caller has enough privileges to receive notifications for
ALL the requested filters, the request will return successfully,
otherwise an exception will be thrown.

This API does not need authentication to be used. This allows to track
contest updates with an access token.

### Parameters

| Name            | Type           | Description | Required |
| --------------- | -------------- | ----------- | -------- |
| `filter`        | `string`       |             | ✓        |
| `problemset_id` | `int`          |             | ✓        |
| `auth_token`    | `null\|string` |             |          |
| `contest_admin` | `null\|string` |             |          |
| `contest_alias` | `null\|string` |             |          |
| `token`         | `null\|string` |             |          |
| `tokens`        | `mixed`        |             |          |

### Returns

| Name               | Type           |
| ------------------ | -------------- |
| `admin`            | `boolean`      |
| `contest_admin`    | `List[string]` |
| `problem_admin`    | `List[string]` |
| `problemset_admin` | `List[number]` |
| `user`             | `string`       |

## `/api/user/verifyEmail/`

### Description

Verifies the user given its verification id

### Parameters

| Name              | Type           | Description | Required |
| ----------------- | -------------- | ----------- | -------- |
| `id`              | `string`       |             | ✓        |
| `usernameOrEmail` | `null\|string` |             |          |

### Returns

_Nothing_
