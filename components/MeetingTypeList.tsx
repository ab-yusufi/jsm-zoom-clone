'use client'

import HomeCard from "./HomeCard"
import { useState } from "react";
import { useRouter } from "next/navigation";
import MeetingModal from "./MeetingModal";
import { useUser } from "@clerk/nextjs";
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useToast } from "@/hooks/use-toast";

const MeetingTypeList = () => {
    const router = useRouter();

    const [meetingState, setMeetingState] = useState<'isScheduleMeeting' | 'isJoiningMeeting' | 'isInstantMeeting' | undefined>(undefined);

    const { user } = useUser();
    const client = useStreamVideoClient();
    const [values, setValues] = useState({
        dateTime: new Date(),
        description: "",
        link: ""
    });

    const [callDetails, setCallDetails] = useState<Call>();

    const [buttonText, setButtonText] = useState("Start Meeting");

    const { toast } = useToast();

    const createMeeting = async () => {
        console.log(callDetails)
        console.log(setValues)
        setButtonText("Creating...Please Wait");
        if (!client || !user) return;

        try {
            if (!values.dateTime) {
                toast({ title: "Please select a date and time" });
                return;
            }
            const id = crypto.randomUUID();
            const call = client.call('default', id);

            if (!call) throw new Error("Failed to create call");

            const startsAt = values.dateTime.toISOString() || new Date(Date.now()).toISOString();

            const description = values.description || 'Instant Meeting';

            await call.getOrCreate({
                data: {
                    starts_at: startsAt,
                    custom: {
                        description
                    }
                }
            })


            setCallDetails(call);

            if (!values.description) {
                router.push(`/meeting/${call.id}`)
            }

            toast({ title: "Meeting created" })
        } catch (error) {
            console.log(error);
            toast({
                title: "Failed to create meeting"
            })
        }
    }

    return (
        <section className='grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4'>
            <HomeCard
                img="/icons/add-meeting.svg"
                title="New Meetings"
                desc="Start and instant meeting"
                color="bg-orange-1"
                handleClick={() => {
                    setMeetingState('isInstantMeeting')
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

            <MeetingModal
                isOpen={meetingState == 'isInstantMeeting'}
                onClose={() => setMeetingState(undefined)}
                title='Start an instant meeting'
                className='text-center'
                buttonText={buttonText}
                handleClick={createMeeting}
            />
        </section>
    )
}

export default MeetingTypeList