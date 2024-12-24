'use client'

import Image from "next/image"
import HomeCard from "./HomeCard"
import { useState } from "react";
import { useRouter } from "next/navigation";

const MeetingTypeList = () => {
    const router = useRouter();

    const [meetingState, setMeetingState] = useState<'isScheduleMeeting' | 'isJoiningMeeting' | 'isInstantMeeting' | undefined>();

    return (
        <section className='grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4'>
            <HomeCard
                img="/icons/add-meeting.svg"
                title="New Meetings"
                desc="Start and instant meeting"
                color="bg-orange-1"
                handleClick={() => {
                    setMeetingState('isJoiningMeeting')
                }}
            />
            <HomeCard
                img="/icons/schedule.svg"
                title="Schedule Meetings"
                desc="Plan your meeting"
                color="bg-blue-1"
                handleClick={() => {
                    setMeetingState('isScheduleMeeting')
                }}
            />
            <HomeCard
                img="/icons/recordings.svg"
                title="View Recordings"
                desc="Check out your recordings"
                color="bg-purple-1"
                handleClick={() => router.push('/recordings')}
            />
            <HomeCard
                img="/icons/join-meeting.svg"
                title="Join Meeting"
                desc="via invitation link"
                color="bg-yellow-1"
                handleClick={() => {
                    setMeetingState('isJoiningMeeting')
                }}
            />
        </section>
    )
}

export default MeetingTypeList